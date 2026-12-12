(function () {
  const ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' }
  ];

  class WebRtcEngine {
    constructor() {
      this.localStream = null;
      this.videoDevices = [];
      this.cameraIndex = 0;
      this.peers = new Map();
      this.remoteStreams = new Map();
      this.connectedPeers = new Set();
      this.speakerOn = false;

      this.audioCtx = null;
      this.gainNode = null;
      this.remoteAudioSources = new Map();

      this.onMediaUpdated = null;
    }

    _notify() {
      if (typeof this.onMediaUpdated === 'function') {
        this.onMediaUpdated();
      }
    }

    _ensureAudioRouter() {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.audioCtx = new AudioCtx();
          this.gainNode = this.audioCtx.createGain();
          this.gainNode.gain.value = this.speakerOn ? 2.2 : 1.0;
          this.gainNode.connect(this.audioCtx.destination);
        }
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    }

    async startMediaSession(callType, speakerInitiallyOn) {
      this.releaseSession();
      this.speakerOn = Boolean(speakerInitiallyOn);
      this._ensureAudioRouter();

      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        this.videoDevices = devices.filter((d) => d.kind === 'videoinput');
      } catch {
        this.videoDevices = [];
      }

      const constraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
        video:
          callType === 'video'
            ? { width: { ideal: 640 }, height: { ideal: 480 } }
            : false
      };

      try {
        this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch {
        // Fallback to audio-only if webcam missing on desktop
        try {
          this.localStream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            video: false
          });
        } catch {
          this.localStream = null;
        }
      }
      this._notify();
    }

    ensurePeerConnection(peerPhone, callbacks) {
      if (this.peers.has(peerPhone)) return this.peers.get(peerPhone);

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      const session = {
        peerPhone,
        pc,
        pendingIce: [],
        isRemoteDescriptionSet: false,
        hasConnectedOnce: false,
        remoteStream: new MediaStream()
      };
      this.peers.set(peerPhone, session);

      if (this.localStream) {
        this.localStream.getTracks().forEach((track) => {
          pc.addTrack(track, this.localStream);
        });
      }

      pc.onicecandidate = (ev) => {
        if (ev.candidate && callbacks.onIceCandidate) {
          callbacks.onIceCandidate(ev.candidate);
        }
      };

      pc.oniceconnectionstatechange = () => {
        const st = pc.iceConnectionState;
        if (st === 'connected' || st === 'completed') {
          session.hasConnectedOnce = true;
          this.connectedPeers.add(peerPhone);
          this._notify();
          if (callbacks.onPeerConnected) callbacks.onPeerConnected();
        } else if (st === 'failed' || st === 'closed') {
          this.connectedPeers.delete(peerPhone);
          this._notify();
          if (session.hasConnectedOnce && callbacks.onPeerDisconnected) {
            callbacks.onPeerDisconnected();
          }
        }
      };

      pc.ontrack = (ev) => {
        const stream = (ev.streams && ev.streams[0]) || session.remoteStream;
        if (!ev.streams || !ev.streams[0]) {
          session.remoteStream.addTrack(ev.track);
        }
        this.remoteStreams.set(peerPhone, stream);
        this._attachRemoteAudio(peerPhone, stream);
        this._notify();
      };

      return session;
    }

    _attachRemoteAudio(peerPhone, stream) {
      if (!stream || stream.getAudioTracks().length === 0) return;
      // Mute hidden audio element when routed through WebAudio GainNode, fallback direct playback
      let audioEl = this.remoteAudioSources.get(peerPhone)?.audioEl;
      if (!audioEl) {
        audioEl = document.createElement('audio');
        audioEl.autoplay = true;
        audioEl.playsInline = true;
        document.body.appendChild(audioEl);
      }
      audioEl.srcObject = stream;

      if (this.audioCtx && this.gainNode) {
        try {
          if (!this.remoteAudioSources.get(peerPhone)?.source) {
            const source = this.audioCtx.createMediaStreamSource(stream);
            source.connect(this.gainNode);
            audioEl.muted = true; // WebAudio handles output + speaker boost
            this.remoteAudioSources.set(peerPhone, { audioEl, source });
            return;
          }
        } catch {}
      }
      audioEl.muted = false;
      this.remoteAudioSources.set(peerPhone, { audioEl, source: null });
    }

    async createOfferForPeer(peerPhone) {
      const session = this.peers.get(peerPhone);
      if (!session) return null;
      const offer = await session.pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true
      });
      await session.pc.setLocalDescription(offer);
      return offer;
    }

    async setRemoteOfferAndCreateAnswer(peerPhone, sdpType, sdpText) {
      const session = this.peers.get(peerPhone);
      if (!session) return null;
      await session.pc.setRemoteDescription(
        new RTCSessionDescription({ type: sdpType || 'offer', sdp: sdpText })
      );
      session.isRemoteDescriptionSet = true;
      await this._flushIce(session);
      const answer = await session.pc.createAnswer();
      await session.pc.setLocalDescription(answer);
      return answer;
    }

    async setRemoteAnswer(peerPhone, sdpType, sdpText) {
      const session = this.peers.get(peerPhone);
      if (!session) return;
      await session.pc.setRemoteDescription(
        new RTCSessionDescription({ type: sdpType || 'answer', sdp: sdpText })
      );
      session.isRemoteDescriptionSet = true;
      await this._flushIce(session);
    }

    async addRemoteIceCandidate(peerPhone, cand) {
      const session = this.peers.get(peerPhone);
      if (!session || !cand || !cand.candidate) return;
      const ice = new RTCIceCandidate({
        sdpMid: cand.sdpMid || '',
        sdpMLineIndex: Number(cand.sdpMLineIndex || 0),
        candidate: cand.candidate
      });
      if (session.isRemoteDescriptionSet) {
        await session.pc.addIceCandidate(ice).catch(() => {});
      } else {
        session.pendingIce.push(ice);
      }
    }

    async _flushIce(session) {
      while (session.pendingIce.length > 0) {
        const next = session.pendingIce.shift();
        await session.pc.addIceCandidate(next).catch(() => {});
      }
    }

    setMuted(muted) {
      if (!this.localStream) return;
      this.localStream.getAudioTracks().forEach((t) => {
        t.enabled = !muted;
      });
    }

    setCameraEnabled(enabled) {
      if (!this.localStream) return;
      this.localStream.getVideoTracks().forEach((t) => {
        t.enabled = enabled;
      });
      this._notify();
    }

    setSpeakerphoneEnabled(enabled) {
      this.speakerOn = Boolean(enabled);
      if (this.gainNode && this.audioCtx) {
        this.gainNode.gain.setValueAtTime(
          this.speakerOn ? 2.2 : 1.0,
          this.audioCtx.currentTime
        );
      }
    }

    async switchCamera() {
      if (this.videoDevices.length <= 1 || !this.localStream) return;
      this.cameraIndex = (this.cameraIndex + 1) % this.videoDevices.length;
      const device = this.videoDevices[this.cameraIndex];
      try {
        const newStream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: device.deviceId }, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false
        });
        const newTrack = newStream.getVideoTracks()[0];
        if (!newTrack) return;

        const oldTracks = this.localStream.getVideoTracks();
        oldTracks.forEach((t) => {
          this.localStream.removeTrack(t);
          t.stop();
        });
        this.localStream.addTrack(newTrack);

        for (const session of this.peers.values()) {
          const sender = session.pc.getSenders().find((s) => s.track && s.track.kind === 'video');
          if (sender) {
            await sender.replaceTrack(newTrack);
          }
        }
        this._notify();
      } catch {}
    }

    removePeer(peerPhone) {
      const session = this.peers.get(peerPhone);
      if (session) {
        try { session.pc.close(); } catch {}
        this.peers.delete(peerPhone);
      }
      const audio = this.remoteAudioSources.get(peerPhone);
      if (audio) {
        try { audio.source?.disconnect(); } catch {}
        try { audio.audioEl?.remove(); } catch {}
        this.remoteAudioSources.delete(peerPhone);
      }
      this.remoteStreams.delete(peerPhone);
      this.connectedPeers.delete(peerPhone);
      this._notify();
    }

    releaseSession() {
      for (const peerPhone of Array.from(this.peers.keys())) {
        this.removePeer(peerPhone);
      }
      if (this.localStream) {
        this.localStream.getTracks().forEach((t) => {
          try { t.stop(); } catch {}
        });
        this.localStream = null;
      }
      this.remoteStreams.clear();
      this.connectedPeers.clear();
      this._notify();
    }
  }

  window.AloqaWebRtc = new WebRtcEngine();
})();
