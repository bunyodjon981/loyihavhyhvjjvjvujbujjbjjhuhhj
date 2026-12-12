const fs = require('fs');
const path = require('path');

class LocalStore {
  constructor(userDataDir) {
    this.dir = userDataDir;
    this.filePath = path.join(userDataDir, 'aloqa_store.json');
    this.state = {
      session: {
        phoneNumber: '',
        countryCode: 'UZB',
        displayName: '',
        isLoggedIn: false
      },
      savedContacts: {},
      callHistory: {},
      chatThreads: {},
      chatMessages: {}
    };
    this._load();
  }

  _load() {
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          this.state = {
            session: parsed.session || this.state.session,
            savedContacts: parsed.savedContacts || {},
            callHistory: parsed.callHistory || {},
            chatThreads: parsed.chatThreads || {},
            chatMessages: parsed.chatMessages || {}
          };
        }
      }
    } catch {
      // Keep clean default state
    }
  }

  _save() {
    try {
      fs.mkdirSync(this.dir, { recursive: true });
      const tmp = `${this.filePath}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), 'utf8');
      fs.renameSync(tmp, this.filePath);
    } catch {
      // Ignore write failure on restricted FS
    }
  }

  getSession() {
    return { ...this.state.session };
  }

  saveSession(phoneNumber, countryCode, displayName) {
    this.state.session = {
      phoneNumber,
      countryCode: countryCode || 'UZB',
      displayName: displayName || phoneNumber,
      isLoggedIn: true
    };
    this._save();
  }

  clearSession() {
    this.state.session = {
      phoneNumber: '',
      countryCode: 'UZB',
      displayName: '',
      isLoggedIn: false
    };
    this._save();
  }

  getSavedContacts() {
    return Object.values(this.state.savedContacts).sort((a, b) =>
      (a.displayName || '').localeCompare(b.displayName || '')
    );
  }

  getSavedContact(phoneNumber) {
    return this.state.savedContacts[phoneNumber] || null;
  }

  upsertSavedContact(contact) {
    this.state.savedContacts[contact.phoneNumber] = {
      phoneNumber: contact.phoneNumber,
      displayName: contact.displayName,
      countryCode: contact.countryCode || 'UZB',
      updatedAt: contact.updatedAt || Date.now()
    };
    this._save();
  }

  deleteSavedContact(phoneNumber) {
    delete this.state.savedContacts[phoneNumber];
    this._save();
  }

  getCallHistory() {
    return Object.values(this.state.callHistory).sort(
      (a, b) => (b.timestamp || 0) - (a.timestamp || 0)
    );
  }

  upsertCallHistory(item) {
    this.state.callHistory[item.callId] = {
      callId: item.callId,
      peerPhone: item.peerPhone,
      peerName: item.peerName,
      direction: item.direction,
      callType: item.callType,
      timestamp: item.timestamp || Date.now(),
      durationSeconds: item.durationSeconds || 0
    };
    this._save();
  }

  deleteCallHistory(callId) {
    delete this.state.callHistory[callId];
    this._save();
  }

  getChatThreads() {
    return Object.values(this.state.chatThreads).sort(
      (a, b) => (b.lastTimestamp || 0) - (a.lastTimestamp || 0)
    );
  }

  upsertChatThread(thread) {
    this.state.chatThreads[thread.peerPhone] = {
      peerPhone: thread.peerPhone,
      peerName: thread.peerName,
      lastMessage: thread.lastMessage || '',
      lastTimestamp: thread.lastTimestamp || 0,
      unreadCount: thread.unreadCount || 0
    };
    this._save();
  }

  clearThreadUnread(peerPhone) {
    if (this.state.chatThreads[peerPhone]) {
      this.state.chatThreads[peerPhone].unreadCount = 0;
      this._save();
    }
  }

  getMessages(peerPhone) {
    return Object.values(this.state.chatMessages)
      .filter((m) => m.peerPhone === peerPhone)
      .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
  }

  getPendingMessages() {
    return Object.values(this.state.chatMessages).filter(
      (m) => m.syncStatus === 'PENDING'
    );
  }

  upsertMessage(msg) {
    this.state.chatMessages[msg.id] = {
      id: msg.id,
      peerPhone: msg.peerPhone,
      senderPhone: msg.senderPhone,
      receiverPhone: msg.receiverPhone,
      text: msg.text,
      timestamp: msg.timestamp || Date.now(),
      syncStatus: msg.syncStatus || 'SYNCED'
    };
    this._save();
  }
}

module.exports = { LocalStore };
