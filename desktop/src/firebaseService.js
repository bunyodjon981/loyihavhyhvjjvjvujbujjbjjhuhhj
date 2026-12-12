const https = require('https');
const net = require('net');
const crypto = require('crypto');
const WebSocket = require('ws');
const { EventEmitter } = require('events');
const {
  normalizePhone,
  formatForDisplay,
  chatPairKey,
  countryFromPhone,
  isValidNumber
} = require('./phoneUtils');
const { hashPassword, verifyPassword } = require('./passwordHasher');

const RTDB_URL = 'https://data-1bc56-default-rtdb.firebaseio.com';
const RTDB_HOST = 'data-1bc56-default-rtdb.firebaseio.com';
const RTDB_NAMESPACE = 'data-1bc56-default-rtdb';

class FirebaseService extends EventEmitter {
  constructor(localStore) {
    super();
    this.localStore = localStore;
    this.isNetworkOnline = true;
    this.networkTimer = null;
    this.syncedPhone = null;

    this.registeredUsers = [];
    this.presenceSocket = null;
    this.presenceReqId = 1;
    this.presenceHeartbeat = null;

    this.streams = new Map();
    this.seenMessageIds = new Set();
    this.seenIceKeys = new Map();
  }

  startNetworkMonitor() {
    this._checkNetwork();
    this.networkTimer = setInterval(() => this._checkNetwork(), 4000);
  }

  stopNetworkMonitor() {
    if (this.networkTimer) {
      clearInterval(this.networkTimer);
      this.networkTimer = null;
    }
  }

  async checkCurrentConnectivity() {
    const ok = await this._probeConnectivity();
    this._applyNetworkState(ok);
    return ok;
  }

  async _checkNetwork() {
    const ok = await this._probeConnectivity();
    this._applyNetworkState(ok);
  }

  _probeConnectivity() {
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => {
        if (!settled) {
          settled = true;
          resolve(val);
        }
      };

      const sock1 = net.createConnection({ host: RTDB_HOST, port: 443 });
      sock1.setTimeout(2500);
      sock1.on('connect', () => {
        sock1.destroy();
        done(true);
      });
      sock1.on('timeout', () => {
        sock1.destroy();
        this._probeFallback(done);
      });
      sock1.on('error', () => {
        sock1.destroy();
        this._probeFallback(done);
      });
    });
  }

  _probeFallback(done) {
    const sock2 = net.createConnection({ host: '8.8.8.8', port: 53 });
    sock2.setTimeout(2000);
    sock2.on('connect', () => {
      sock2.destroy();
      done(true);
    });
    sock2.on('timeout', () => {
      sock2.destroy();
      done(false);
    });
    sock2.on('error', () => {
      sock2.destroy();
      done(false);
    });
  }

  _applyNetworkState(online) {
    const changed = this.isNetworkOnline !== online;
    this.isNetworkOnline = online;
    if (changed) {
      this.emit('network-status', online);
      if (!online) {
        this._closePresenceSocket();
      } else if (this.syncedPhone) {
        this._connectPresenceSocket(this.syncedPhone);
        this.flushPendingMessages(this.syncedPhone);
      }
    }
  }

  buildPathUrl(dbPath) {
    const encoded = String(dbPath)
      .split('/')
      .filter(Boolean)
      .map((seg) => encodeURIComponent(seg))
      .join('/');
    return `${RTDB_URL}/${encoded}.json`;
  }

  httpJson(method, dbPath, bodyObj = undefined, extraHeaders = {}) {
    return new Promise((resolve, reject) => {
      const targetUrl = new URL(this.buildPathUrl(dbPath));
      const payload = bodyObj !== undefined ? JSON.stringify(bodyObj) : null;
      const headers = { ...extraHeaders };
      if (payload !== null) {
        headers['Content-Type'] = 'application/json; charset=utf-8';
        headers['Content-Length'] = Buffer.byteLength(payload, 'utf8');
      }

      const req = https.request(
        {
          hostname: targetUrl.hostname,
          port: 443,
          path: targetUrl.pathname + targetUrl.search,
          method,
          headers,
          timeout: 15000
        },
        (res) => {
          const chunks = [];
          res.on('data', (d) => chunks.push(d));
          res.on('end', () => {
            const raw = Buffer.concat(chunks).toString('utf8');
            resolve({ statusCode: res.statusCode || 0, headers: res.headers, body: raw });
          });
        }
      );

      req.on('timeout', () => {
        req.destroy(new Error('Vaqt tugadi'));
      });
      req.on('error', (err) => reject(err));
      if (payload !== null) {
        req.write(payload);
      }
      req.end();
    });
  }

  async getJson(dbPath) {
    const res = await this.httpJson('GET', dbPath);
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw new Error(`HTTP ${res.statusCode}`);
    }
    const trimmed = res.body.trim();
    if (!trimmed || trimmed === 'null') return null;
    return JSON.parse(trimmed);
  }

  async putJson(dbPath, data) {
    const res = await this.httpJson('PUT', dbPath, data);
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw new Error(`PUT ${res.statusCode}`);
    }
    return res.body ? JSON.parse(res.body) : null;
  }

  async patchJson(dbPath, data) {
    const res = await this.httpJson('PATCH', dbPath, data);
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw new Error(`PATCH ${res.statusCode}`);
    }
    return res.body ? JSON.parse(res.body) : null;
  }

  async postJson(dbPath, data) {
    const res = await this.httpJson('POST', dbPath, data);
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw new Error(`POST ${res.statusCode}`);
    }
    return res.body ? JSON.parse(res.body) : null;
  }

  async checkNumberAvailability(rawPhone) {
    const phone = normalizePhone(rawPhone);
    try {
      const data = await this.getJson(`users/${phone}`);
      if (!data) {
        return { status: 'available' };
      }
      return {
        status: 'registered',
        displayName: data.displayName || formatForDisplay(phone)
      };
    } catch (e) {
      return { status: 'error', message: e.message || 'Internet aloqasini tekshiring' };
    }
  }

  async registerNumber(rawPhone, countryCode, password, displayName) {
    const phone = normalizePhone(rawPhone);
    const trimmedName = String(displayName || '').trim() || formatForDisplay(phone);
    const passwordHash = hashPassword(password);

    try {
      const checkRes = await this.httpJson('GET', `users/${phone}`, undefined, {
        'X-Firebase-ETag': 'true'
      });
      if (checkRes.statusCode < 200 || checkRes.statusCode >= 300) {
        return { ok: false, error: `Server xatosi: ${checkRes.statusCode}` };
      }
      const etag = checkRes.headers['etag'] || 'null_etag';
      const existing = checkRes.body.trim();
      if (existing && existing !== 'null') {
        return { ok: false, error: 'Bu raqam allaqachon band qilingan. Parol bilan kiring.' };
      }

      const payload = {
        phoneNumber: phone,
        country: countryCode || 'UZB',
        displayName: trimmedName,
        passwordHash,
        online: true,
        lastSeen: { '.sv': 'timestamp' },
        createdAt: { '.sv': 'timestamp' }
      };

      const putRes = await this.httpJson('PUT', `users/${phone}`, payload, {
        'If-Match': etag
      });
      if (putRes.statusCode === 412) {
        return { ok: false, error: 'Bu raqam allaqachon band qilingan. Parol bilan kiring.' };
      }
      if (putRes.statusCode < 200 || putRes.statusCode >= 300) {
        return { ok: false, error: `Roʻyxatdan oʻtishda xatolik: ${putRes.statusCode}` };
      }

      return {
        ok: true,
        profile: {
          phoneNumber: phone,
          country: countryCode || 'UZB',
          displayName: trimmedName,
          online: true
        }
      };
    } catch (e) {
      return { ok: false, error: e.message || 'Roʻyxatdan oʻtishda xatolik yuz berdi' };
    }
  }

  async loginWithPassword(rawPhone, password) {
    const phone = normalizePhone(rawPhone);
    try {
      const obj = await this.getJson(`users/${phone}`);
      if (!obj) {
        return { ok: false, error: 'Raqam topilmadi' };
      }
      if (!verifyPassword(password, obj.passwordHash || '')) {
        return { ok: false, error: 'Parol notoʻgʻri kiritildi' };
      }
      const country = obj.country || 'UZB';
      const displayName =
        obj.displayName && String(obj.displayName).trim()
          ? String(obj.displayName).trim()
          : formatForDisplay(phone);

      await this.patchJson(`users/${phone}`, {
        online: true,
        lastSeen: { '.sv': 'timestamp' }
      });

      return {
        ok: true,
        profile: {
          phoneNumber: phone,
          country,
          displayName,
          online: true
        }
      };
    } catch (e) {
      return { ok: false, error: e.message || 'Kirishda xatolik yuz berdi' };
    }
  }

  async getUserProfile(rawPhone) {
    const phone = normalizePhone(rawPhone);
    if (!phone) return null;
    try {
      const obj = await this.getJson(`users/${phone}`);
      if (!obj) return null;
      return {
        phoneNumber: phone,
        country: obj.country || 'UZB',
        displayName:
          obj.displayName && String(obj.displayName).trim()
            ? String(obj.displayName).trim()
            : formatForDisplay(phone),
        online: Boolean(obj.online),
        lastSeen: Number(obj.lastSeen || 0)
      };
    } catch {
      return null;
    }
  }

  setOnlinePresence(rawPhone, online) {
    const phone = normalizePhone(rawPhone);
    if (!phone) return Promise.resolve();
    return this.patchJson(`users/${phone}`, {
      online: Boolean(online),
      lastSeen: { '.sv': 'timestamp' }
    }).catch(() => {});
  }

  startSyncForUser(rawPhone) {
    const myPhone = normalizePhone(rawPhone);
    if (!myPhone) return;
    if (this.syncedPhone === myPhone && this.streams.has('users')) return;

    this.stopSync(false);
    this.syncedPhone = myPhone;

    this._connectPresenceSocket(myPhone);
    this.setOnlinePresence(myPhone, true);

    this.presenceHeartbeat = setInterval(() => {
      if (this.isNetworkOnline && this.syncedPhone === myPhone) {
        this.setOnlinePresence(myPhone, true);
      }
    }, 20000);

    this.startStream('users', 'users', (data) => {
      if (!data || typeof data !== 'object') return;
      const list = Object.entries(data)
        .filter(([phone, v]) => phone !== myPhone && v && typeof v === 'object')
        .map(([phone, userObj]) => ({
          phoneNumber: phone,
          country: userObj.country || 'UZB',
          displayName:
            userObj.displayName && String(userObj.displayName).trim()
              ? String(userObj.displayName).trim()
              : formatForDisplay(phone),
          online: Boolean(userObj.online),
          lastSeen: Number(userObj.lastSeen || 0)
        }))
        .sort((a, b) => Number(b.online) - Number(a.online));
      this.registeredUsers = list;
      this.emit('registered-users', list);
    });

    this.startStream(`userChats:${myPhone}`, `userChats/${myPhone}`, (data) => {
      if (!data || typeof data !== 'object') return;
      Object.entries(data).forEach(([peerPhone, threadObj]) => {
        if (!threadObj || typeof threadObj !== 'object') return;
        const saved = this.localStore.getSavedContact(peerPhone);
        this.localStore.upsertChatThread({
          peerPhone,
          peerName: (saved && saved.displayName) || formatForDisplay(peerPhone),
          lastMessage: String(threadObj.lastMessage || ''),
          lastTimestamp: Number(threadObj.lastTimestamp || 0),
          unreadCount: Number(threadObj.unreadCount || 0)
        });
        this.attachMessagesListener(myPhone, peerPhone);
      });
      this.emit('local-snapshot');
      this.flushPendingMessages(myPhone);
    });

    this.startStream(`userIncoming:${myPhone}`, `userIncoming/${myPhone}`, (obj) => {
      if (!obj || typeof obj !== 'object') {
        this.emit('incoming-call', null);
        return;
      }
      this.emit('incoming-call', {
        callId: String(obj.callId || ''),
        callerPhone: String(obj.callerPhone || ''),
        callerName: String(obj.callerName || ''),
        callType: obj.callType === 'video' ? 'video' : 'audio',
        status: String(obj.status || ''),
        timestamp: Number(obj.timestamp || 0)
      });
    });

    // Re-attach message listeners for existing local threads
    this.localStore.getChatThreads().forEach((t) => {
      this.attachMessagesListener(myPhone, t.peerPhone);
    });
  }

  attachMessagesListener(myPhone, peerRawPhone) {
    const peerPhone = normalizePhone(peerRawPhone);
    const pairKey = chatPairKey(myPhone, peerPhone);
    const streamKey = `messages:${pairKey}`;
    if (this.streams.has(streamKey)) return;

    this.startStream(streamKey, `chats/${pairKey}/messages`, (obj) => {
      if (!obj || typeof obj !== 'object') return;
      let latestMsgText = '';
      let latestTs = 0;
      let changed = false;

      Object.entries(obj).forEach(([id, msgObj]) => {
        if (!msgObj || typeof msgObj !== 'object') return;
        const text = String(msgObj.text || '');
        if (!text.trim()) return;
        const ts = Number(msgObj.timestamp || Date.now());
        if (!this.seenMessageIds.has(`${pairKey}_${id}`)) {
          this.seenMessageIds.add(`${pairKey}_${id}`);
          this.localStore.upsertMessage({
            id,
            peerPhone,
            senderPhone: String(msgObj.senderPhone || ''),
            receiverPhone: String(msgObj.receiverPhone || ''),
            text,
            timestamp: ts,
            syncStatus: 'SYNCED'
          });
          changed = true;
        }
        if (ts >= latestTs) {
          latestTs = ts;
          latestMsgText = text;
        }
      });

      if (latestMsgText.trim()) {
        const saved = this.localStore.getSavedContact(peerPhone);
        this.localStore.upsertChatThread({
          peerPhone,
          peerName: (saved && saved.displayName) || formatForDisplay(peerPhone),
          lastMessage: latestMsgText,
          lastTimestamp: latestTs,
          unreadCount: 0
        });
      }
      if (changed) {
        this.emit('messages-updated', {
          peerPhone,
          messages: this.localStore.getMessages(peerPhone)
        });
        this.emit('local-snapshot');
      }
    });
  }

  async sendMessage(myRawPhone, peerRawPhone, text) {
    const myPhone = normalizePhone(myRawPhone);
    const peerPhone = normalizePhone(peerRawPhone);
    const trimmed = String(text || '').trim();
    if (!myPhone || !peerPhone || !trimmed) return;

    this.attachMessagesListener(myPhone, peerPhone);
    const msgId = crypto.randomUUID();
    const now = Date.now();

    const entity = {
      id: msgId,
      peerPhone,
      senderPhone: myPhone,
      receiverPhone: peerPhone,
      text: trimmed,
      timestamp: now,
      syncStatus: 'PENDING'
    };
    this.localStore.upsertMessage(entity);
    const saved = this.localStore.getSavedContact(peerPhone);
    this.localStore.upsertChatThread({
      peerPhone,
      peerName: (saved && saved.displayName) || formatForDisplay(peerPhone),
      lastMessage: trimmed,
      lastTimestamp: now,
      unreadCount: 0
    });
    this.emit('messages-updated', {
      peerPhone,
      messages: this.localStore.getMessages(peerPhone)
    });
    this.emit('local-snapshot');

    await this._pushMessageToFirebase(myPhone, entity);
  }

  async _pushMessageToFirebase(myPhone, msg) {
    const pairKey = chatPairKey(msg.senderPhone, msg.receiverPhone);
    try {
      await this.putJson(`chats/${pairKey}/messages/${msg.id}`, {
        id: msg.id,
        senderPhone: msg.senderPhone,
        receiverPhone: msg.receiverPhone,
        text: msg.text,
        timestamp: msg.timestamp
      });
      this.localStore.upsertMessage({ ...msg, syncStatus: 'SYNCED' });
      await Promise.allSettled([
        this.putJson(`userChats/${myPhone}/${msg.receiverPhone}`, {
          peerPhone: msg.receiverPhone,
          lastMessage: msg.text,
          lastTimestamp: msg.timestamp,
          lastSender: myPhone,
          unreadCount: 0
        }),
        this.putJson(`userChats/${msg.receiverPhone}/${myPhone}`, {
          peerPhone: myPhone,
          lastMessage: msg.text,
          lastTimestamp: msg.timestamp,
          lastSender: myPhone,
          unreadCount: 1
        })
      ]);
      this.emit('messages-updated', {
        peerPhone: msg.peerPhone,
        messages: this.localStore.getMessages(msg.peerPhone)
      });
    } catch {
      // Remains PENDING until online
    }
  }

  async flushPendingMessages(myPhone) {
    const pending = this.localStore.getPendingMessages();
    for (const msg of pending) {
      await this._pushMessageToFirebase(myPhone, msg);
    }
  }

  clearUnreadInFirebase(myRawPhone, peerRawPhone) {
    const myPhone = normalizePhone(myRawPhone);
    const peerPhone = normalizePhone(peerRawPhone);
    if (!myPhone || !peerPhone) return;
    this.putJson(`userChats/${myPhone}/${peerPhone}/unreadCount`, 0).catch(() => {});
  }

  // Call signaling RPCs
  async createOutgoingRoomCall(callerPhone, callerName, calleePhone, calleeName, callType) {
    const callId = crypto.randomUUID();
    const now = Date.now();
    const callData = {
      callId,
      hostPhone: callerPhone,
      callType: callType === 'video' ? 'video' : 'audio',
      status: 'ringing',
      createdAt: now,
      participants: {
        [callerPhone]: {
          phoneNumber: callerPhone,
          displayName: callerName,
          status: 'joined',
          updatedAt: now
        },
        [calleePhone]: {
          phoneNumber: calleePhone,
          displayName: calleeName,
          status: 'ringing',
          updatedAt: now
        }
      }
    };
    const incomingData = {
      callId,
      callerPhone,
      callerName,
      callType: callType === 'video' ? 'video' : 'audio',
      status: 'ringing',
      timestamp: now
    };
    await this.putJson(`calls/${callId}`, callData);
    await this.putJson(`userIncoming/${calleePhone}`, incomingData);
    return callId;
  }

  inviteParticipantToRoom(callId, inviterPhone, inviterName, targetPhone, targetName, callType) {
    const now = Date.now();
    return Promise.allSettled([
      this.putJson(`calls/${callId}/participants/${targetPhone}`, {
        phoneNumber: targetPhone,
        displayName: targetName,
        status: 'ringing',
        updatedAt: now
      }),
      this.putJson(`userIncoming/${targetPhone}`, {
        callId,
        callerPhone: inviterPhone,
        callerName: inviterName,
        callType: callType === 'video' ? 'video' : 'audio',
        status: 'ringing',
        timestamp: now
      })
    ]);
  }

  updateParticipantStatus(callId, phone, displayName, status) {
    if (!callId || !phone) return Promise.resolve();
    const updates = {
      phoneNumber: phone,
      status,
      updatedAt: { '.sv': 'timestamp' }
    };
    if (displayName && String(displayName).trim()) {
      updates.displayName = displayName;
    }
    return this.patchJson(`calls/${callId}/participants/${phone}`, updates)
      .then(() => {
        if (status === 'joined') {
          return this.putJson(`calls/${callId}/status`, 'active');
        }
        return null;
      })
      .catch(() => {});
  }

  updateUserIncomingStatus(targetPhone, status) {
    if (!targetPhone) return Promise.resolve();
    return this.putJson(`userIncoming/${targetPhone}/status`, status).catch(() => {});
  }

  updateRoomStatus(callId, status) {
    if (!callId) return Promise.resolve();
    return this.putJson(`calls/${callId}/status`, status).catch(() => {});
  }

  writePairOffer(callId, pairKey, sdp, type) {
    return this.putJson(`calls/${callId}/signals/${pairKey}/offer`, { sdp, type }).catch(() => {});
  }

  writePairAnswer(callId, pairKey, sdp, type) {
    return this.putJson(`calls/${callId}/signals/${pairKey}/answer`, { sdp, type }).catch(() => {});
  }

  addPairIceCandidate(callId, pairKey, isOfferer, sdpMid, sdpMLineIndex, candidate) {
    const node = isOfferer ? 'callerCandidates' : 'calleeCandidates';
    return this.postJson(`calls/${callId}/signals/${pairKey}/${node}`, {
      sdpMid: sdpMid || '',
      sdpMLineIndex: Number(sdpMLineIndex || 0),
      candidate
    }).catch(() => {});
  }

  subscribeRoom(callId) {
    const key = `room:${callId}`;
    this.stopStream(key);
    this.startStream(key, `calls/${callId}`, (obj) => {
      if (!obj || typeof obj !== 'object') {
        this.emit('room-snapshot', { callId, snapshot: null });
        return;
      }
      const pObj = obj.participants && typeof obj.participants === 'object' ? obj.participants : {};
      const participants = Object.entries(pObj)
        .filter(([, v]) => v && typeof v === 'object')
        .map(([k, po]) => {
          const phone = po.phoneNumber || k;
          return {
            phoneNumber: phone,
            displayName:
              po.displayName && String(po.displayName).trim()
                ? String(po.displayName).trim()
                : formatForDisplay(phone),
            status: po.status || 'ringing'
          };
        });
      this.emit('room-snapshot', {
        callId,
        snapshot: {
          callId: obj.callId || callId,
          hostPhone: obj.hostPhone || '',
          callType: obj.callType === 'video' ? 'video' : 'audio',
          status: obj.status || '',
          participants
        }
      });
    });
  }

  unsubscribeRoom(callId) {
    this.stopStream(`room:${callId}`);
  }

  subscribePairSignal(callId, pairKey) {
    const key = `signal:${callId}:${pairKey}`;
    this.stopStream(key);
    this.startStream(key, `calls/${callId}/signals/${pairKey}`, (obj) => {
      const safe = obj && typeof obj === 'object' ? obj : {};
      this.emit('pair-signal', {
        callId,
        pairKey,
        signal: {
          offer: safe.offer || null,
          answer: safe.answer || null
        }
      });
    });
  }

  unsubscribePairSignal(callId, pairKey) {
    this.stopStream(`signal:${callId}:${pairKey}`);
  }

  subscribePairIce(callId, pairKey, fromOfferer) {
    const node = fromOfferer ? 'callerCandidates' : 'calleeCandidates';
    const key = `ice:${callId}:${pairKey}:${node}`;
    this.stopStream(key);
    const seen = new Set();
    this.seenIceKeys.set(key, seen);

    this.startStream(key, `calls/${callId}/signals/${pairKey}/${node}`, (obj) => {
      if (!obj || typeof obj !== 'object') return;
      Object.entries(obj).forEach(([k, co]) => {
        if (seen.has(k) || !co || typeof co !== 'object') return;
        seen.add(k);
        if (co.candidate) {
          this.emit('pair-ice', {
            callId,
            pairKey,
            fromOfferer,
            candidate: {
              sdpMid: String(co.sdpMid || ''),
              sdpMLineIndex: Number(co.sdpMLineIndex || 0),
              candidate: String(co.candidate)
            }
          });
        }
      });
    });
  }

  unsubscribePairIce(callId, pairKey, fromOfferer) {
    const node = fromOfferer ? 'callerCandidates' : 'calleeCandidates';
    const key = `ice:${callId}:${pairKey}:${node}`;
    this.stopStream(key);
    this.seenIceKeys.delete(key);
  }

  autoSaveContactIfMissing(rawPhone, preferredName) {
    const phone = normalizePhone(rawPhone);
    if (!isValidNumber(phone)) return;
    if (!this.localStore.getSavedContact(phone)) {
      const cleanName =
        String(preferredName || '').trim() || formatForDisplay(phone);
      this.localStore.upsertSavedContact({
        phoneNumber: phone,
        displayName: cleanName,
        countryCode: countryFromPhone(phone).code,
        updatedAt: Date.now()
      });
      this.emit('local-snapshot');
    }
  }

  stopSync(markOffline = true) {
    const current = this.syncedPhone;
    if (markOffline && current) {
      this.setOnlinePresence(current, false);
    }
    this._closePresenceSocket();
    if (this.presenceHeartbeat) {
      clearInterval(this.presenceHeartbeat);
      this.presenceHeartbeat = null;
    }
    for (const key of Array.from(this.streams.keys())) {
      this.stopStream(key);
    }
    this.seenMessageIds.clear();
    this.seenIceKeys.clear();
    this.syncedPhone = null;
  }

  // RTDB WebSocket v=5 real-time onDisconnect presence
  _connectPresenceSocket(myPhone, hostOverride = null) {
    if (!this.isNetworkOnline) return;
    this._closePresenceSocket();
    const wsUrl = hostOverride
      ? `wss://${hostOverride}/.ws?v=5&ns=${RTDB_NAMESPACE}`
      : `wss://${RTDB_HOST}/.ws?v=5`;

    let closed = false;
    try {
      const ws = new WebSocket(wsUrl);
      this.presenceSocket = ws;

      ws.on('message', (buf) => {
        if (closed) return;
        let root;
        try {
          root = JSON.parse(buf.toString('utf8'));
        } catch {
          return;
        }
        if (root && root.t === 'c' && root.d) {
          const ct = root.d.t;
          if (ct === 'r' && root.d.d && this.isNetworkOnline && this.syncedPhone === myPhone) {
            closed = true;
            try { ws.close(); } catch {}
            this._connectPresenceSocket(myPhone, root.d.d);
          } else if (ct === 'h') {
            this._sendWsCmd(ws, 'o', `users/${myPhone}/online`, false);
            this._sendWsCmd(ws, 'o', `users/${myPhone}/lastSeen`, { '.sv': 'timestamp' });
            this._sendWsCmd(ws, 'p', `users/${myPhone}/online`, true);
            this._sendWsCmd(ws, 'p', `users/${myPhone}/lastSeen`, { '.sv': 'timestamp' });
          }
        }
      });

      ws.on('error', () => {});
    } catch {
      // Ignore WS connect failures
    }
  }

  _sendWsCmd(ws, action, dbPath, data) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    const frame = {
      t: 'd',
      d: {
        r: this.presenceReqId++,
        a: action,
        b: { p: dbPath, d: data }
      }
    };
    try {
      ws.send(JSON.stringify(frame));
    } catch {}
  }

  _closePresenceSocket() {
    if (this.presenceSocket) {
      try {
        this.presenceSocket.close();
      } catch {}
      this.presenceSocket = null;
    }
  }

  // SSE stream with automatic reconnect
  startStream(key, dbPath, onData) {
    this.stopStream(key);
    const controller = { cancelled: false, req: null, timer: null, rootState: null };
    this.streams.set(key, controller);

    const connect = () => {
      if (controller.cancelled) return;
      if (!this.isNetworkOnline) {
        controller.timer = setTimeout(connect, 1500);
        return;
      }

      const targetUrl = new URL(this.buildPathUrl(dbPath));
      const req = https.request(
        {
          hostname: targetUrl.hostname,
          port: 443,
          path: targetUrl.pathname + targetUrl.search,
          method: 'GET',
          headers: { Accept: 'text/event-stream' }
        },
        (res) => {
          if (res.statusCode < 200 || res.statusCode >= 300) {
            res.resume();
            if (!controller.cancelled) {
              controller.timer = setTimeout(connect, 2500);
            }
            return;
          }

          let buffer = '';
          let eventName = '';
          let dataLines = [];

          res.on('data', (chunk) => {
            if (controller.cancelled) return;
            buffer += chunk.toString('utf8');
            let idx;
            while ((idx = buffer.indexOf('\n')) !== -1) {
              const line = buffer.slice(0, idx).replace(/\r$/, '');
              buffer = buffer.slice(idx + 1);

              if (line.startsWith('event:')) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith('data:')) {
                dataLines.push(line.slice(5).trim());
              } else if (line === '') {
                const rawData = dataLines.join('\n');
                dataLines = [];
                if (eventName === 'put' || eventName === 'patch') {
                  try {
                    const parsed = JSON.parse(rawData);
                    const relPath = parsed.path || '/';
                    const val = parsed.data !== undefined ? parsed.data : null;
                    controller.rootState =
                      eventName === 'put'
                        ? applyPut(controller.rootState, relPath, val)
                        : applyPatch(controller.rootState, relPath, val);
                    onData(controller.rootState);
                  } catch {}
                } else if (eventName === 'cancel' || eventName === 'auth_revoked') {
                  res.destroy();
                }
                eventName = '';
              }
            }
          });

          res.on('end', () => {
            if (!controller.cancelled) {
              controller.timer = setTimeout(connect, 1800);
            }
          });

          res.on('error', () => {
            if (!controller.cancelled) {
              controller.timer = setTimeout(connect, 1800);
            }
          });
        }
      );

      controller.req = req;
      req.on('error', () => {
        if (!controller.cancelled) {
          controller.timer = setTimeout(connect, 1800);
        }
      });
      req.end();
    };

    connect();
  }

  stopStream(key) {
    const controller = this.streams.get(key);
    if (!controller) return;
    controller.cancelled = true;
    if (controller.timer) clearTimeout(controller.timer);
    if (controller.req) {
      try {
        controller.req.destroy();
      } catch {}
    }
    this.streams.delete(key);
  }
}

function applyPut(root, relPath, value) {
  const segments = String(relPath || '/').split('/').filter(Boolean);
  if (segments.length === 0) return value;
  return setAtSegments(root, segments, 0, value);
}

function applyPatch(root, relPath, value) {
  if (!value || typeof value !== 'object') return root;
  const segments = String(relPath || '/').split('/').filter(Boolean);
  let updated = root;
  Object.entries(value).forEach(([k, v]) => {
    updated = setAtSegments(updated, [...segments, k], 0, v);
  });
  return updated;
}

function setAtSegments(current, segments, index, value) {
  const key = segments[index];
  const obj = current && typeof current === 'object' && !Array.isArray(current) ? { ...current } : {};
  if (index === segments.length - 1) {
    if (value === null || value === undefined) {
      delete obj[key];
    } else {
      obj[key] = value;
    }
  } else {
    const child = obj[key] && typeof obj[key] === 'object' ? obj[key] : {};
    obj[key] = setAtSegments(child, segments, index + 1, value);
  }
  return obj;
}

module.exports = { FirebaseService };
