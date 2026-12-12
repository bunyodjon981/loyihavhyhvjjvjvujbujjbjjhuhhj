(function () {
  class TonePlayer {
    constructor() {
      this.ctx = null;
      this.timer = null;
    }

    _ensureCtx() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _playTone(freq, durationMs) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const dur = durationMs / 1000;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
        gain.gain.setValueAtTime(0.18, Math.max(now + 0.015, now + dur - 0.02));
        gain.gain.linearRampToValueAtTime(0.001, now + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
      } catch {}
    }

    startRingback() {
      this.stopAll();
      const cycle = () => {
        this._playTone(440, 400);
        setTimeout(() => {
          if (this.timer) this._playTone(440, 400);
        }, 600);
      };
      cycle();
      this.timer = setInterval(cycle, 3000);
    }

    startIncomingRingtone() {
      this.stopAll();
      const cycle = () => {
        this._playTone(523.25, 220);
        setTimeout(() => {
          if (this.timer) this._playTone(659.25, 240);
        }, 280);
      };
      cycle();
      this.timer = setInterval(cycle, 2200);
    }

    stopAll() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }
  }

  window.AloqaTonePlayer = new TonePlayer();
})();
