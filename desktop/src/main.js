const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const { LocalStore } = require('./localStore');
const { FirebaseService } = require('./firebaseService');
const { normalizePhone, formatForDisplay, countryFromPhone } = require('./phoneUtils');

let mainWindow = null;
let localStore = null;
let firebase = null;
let isQuitting = false;

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (process.platform === 'win32') {
  app.setAppUserModelId('com.aistudio.aloqa.desktop');
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function getLocalSnapshot() {
  return {
    session: localStore.getSession(),
    savedContacts: localStore.getSavedContacts(),
    callHistory: localStore.getCallHistory(),
    chatThreads: localStore.getChatThreads(),
    isOnline: firebase.isNetworkOnline,
    registeredUsers: firebase.registeredUsers
  };
}

function sendToRenderer(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

function createWindow() {
  Menu.setApplicationMenu(null);

  const iconFile = process.platform === 'win32' ? 'aloqa.ico' : 'aloqa.png';
  mainWindow = new BrowserWindow({
    width: 1040,
    height: 740,
    minWidth: 420,
    minHeight: 620,
    title: 'Aloqa',
    icon: path.join(__dirname, '..', 'assets', iconFile),
    backgroundColor: '#F6FAF8',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  localStore = new LocalStore(app.getPath('userData'));
  firebase = new FirebaseService(localStore);

  firebase.on('network-status', (online) => sendToRenderer('network-status', online));
  firebase.on('registered-users', (users) => sendToRenderer('registered-users', users));
  firebase.on('local-snapshot', () => sendToRenderer('local-snapshot', getLocalSnapshot()));
  firebase.on('messages-updated', (data) => sendToRenderer('messages-updated', data));
  firebase.on('incoming-call', (payload) => sendToRenderer('incoming-call', payload));
  firebase.on('room-snapshot', (data) => sendToRenderer('room-snapshot', data));
  firebase.on('pair-signal', (data) => sendToRenderer('pair-signal', data));
  firebase.on('pair-ice', (data) => sendToRenderer('pair-ice', data));

  firebase.startNetworkMonitor();
  const sess = localStore.getSession();
  if (sess.isLoggedIn && sess.phoneNumber) {
    firebase.startSyncForUser(sess.phoneNumber);
  }

  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('before-quit', (e) => {
  if (isQuitting) return;
  isQuitting = true;
  if (firebase) {
    e.preventDefault();
    const currentPhone = firebase.syncedPhone;
    firebase.stopNetworkMonitor();
    const offlineWrite = currentPhone
      ? firebase.setOnlinePresence(currentPhone, false)
      : Promise.resolve();
    firebase.stopSync(false);
    Promise.race([
      offlineWrite,
      new Promise((resolve) => setTimeout(resolve, 750))
    ]).finally(() => {
      app.quit();
    });
  }
});

app.on('window-all-closed', () => {
  app.quit();
});

function registerIpcHandlers() {
  ipcMain.handle('get-initial-snapshot', () => getLocalSnapshot());

  ipcMain.handle('check-network', () => firebase.checkCurrentConnectivity());

  ipcMain.handle('check-number', async (_e, phone) => firebase.checkNumberAvailability(phone));

  ipcMain.handle('register-number', async (_e, { phone, countryCode, password, displayName }) => {
    const res = await firebase.registerNumber(phone, countryCode, password, displayName);
    if (res.ok && res.profile) {
      localStore.saveSession(res.profile.phoneNumber, res.profile.country, res.profile.displayName);
      firebase.startSyncForUser(res.profile.phoneNumber);
      sendToRenderer('local-snapshot', getLocalSnapshot());
    }
    return res;
  });

  ipcMain.handle('login-password', async (_e, { phone, password }) => {
    const res = await firebase.loginWithPassword(phone, password);
    if (res.ok && res.profile) {
      localStore.saveSession(res.profile.phoneNumber, res.profile.country, res.profile.displayName);
      firebase.startSyncForUser(res.profile.phoneNumber);
      sendToRenderer('local-snapshot', getLocalSnapshot());
    }
    return res;
  });

  ipcMain.handle('logout', () => {
    firebase.stopSync(true);
    localStore.clearSession();
    sendToRenderer('local-snapshot', getLocalSnapshot());
    return true;
  });

  ipcMain.handle('save-contact', (_e, { phone, name }) => {
    const norm = normalizePhone(phone);
    const cleanName = String(name || '').trim() || formatForDisplay(norm);
    localStore.upsertSavedContact({
      phoneNumber: norm,
      displayName: cleanName,
      countryCode: countryFromPhone(norm).code,
      updatedAt: Date.now()
    });
    sendToRenderer('local-snapshot', getLocalSnapshot());
    return true;
  });

  ipcMain.handle('auto-save-contact', (_e, { phone, name }) => {
    firebase.autoSaveContactIfMissing(phone, name);
    return true;
  });

  ipcMain.handle('delete-contact', (_e, phone) => {
    localStore.deleteSavedContact(normalizePhone(phone));
    sendToRenderer('local-snapshot', getLocalSnapshot());
    return true;
  });

  ipcMain.handle('delete-history', (_e, callId) => {
    localStore.deleteCallHistory(callId);
    sendToRenderer('local-snapshot', getLocalSnapshot());
    return true;
  });

  ipcMain.handle('upsert-history', (_e, item) => {
    localStore.upsertCallHistory(item);
    sendToRenderer('local-snapshot', getLocalSnapshot());
    return true;
  });

  ipcMain.handle('open-chat', (_e, peerPhone) => {
    const norm = normalizePhone(peerPhone);
    const sess = localStore.getSession();
    if (sess.isLoggedIn && norm) {
      firebase.attachMessagesListener(sess.phoneNumber, norm);
      localStore.clearThreadUnread(norm);
      firebase.clearUnreadInFirebase(sess.phoneNumber, norm);
      sendToRenderer('local-snapshot', getLocalSnapshot());
    }
    return localStore.getMessages(norm);
  });

  ipcMain.handle('get-messages', (_e, peerPhone) => {
    return localStore.getMessages(normalizePhone(peerPhone));
  });

  ipcMain.handle('send-message', async (_e, { peerPhone, text }) => {
    const sess = localStore.getSession();
    if (!sess.isLoggedIn) return;
    await firebase.sendMessage(sess.phoneNumber, peerPhone, text);
  });

  ipcMain.handle('get-user-profile', async (_e, phone) => firebase.getUserProfile(phone));

  ipcMain.handle('create-outgoing-call', async (_e, { callerPhone, callerName, calleePhone, calleeName, callType }) => {
    return firebase.createOutgoingRoomCall(callerPhone, callerName, calleePhone, calleeName, callType);
  });

  ipcMain.handle('invite-participant', (_e, { callId, inviterPhone, inviterName, targetPhone, targetName, callType }) => {
    return firebase.inviteParticipantToRoom(callId, inviterPhone, inviterName, targetPhone, targetName, callType);
  });

  ipcMain.handle('update-participant-status', (_e, { callId, phone, displayName, status }) => {
    return firebase.updateParticipantStatus(callId, phone, displayName, status);
  });

  ipcMain.handle('update-incoming-status', (_e, { targetPhone, status }) => {
    return firebase.updateUserIncomingStatus(targetPhone, status);
  });

  ipcMain.handle('update-room-status', (_e, { callId, status }) => {
    return firebase.updateRoomStatus(callId, status);
  });

  ipcMain.handle('write-pair-offer', (_e, { callId, pairKey, sdp, type }) => {
    return firebase.writePairOffer(callId, pairKey, sdp, type);
  });

  ipcMain.handle('write-pair-answer', (_e, { callId, pairKey, sdp, type }) => {
    return firebase.writePairAnswer(callId, pairKey, sdp, type);
  });

  ipcMain.handle('add-pair-ice', (_e, { callId, pairKey, isOfferer, sdpMid, sdpMLineIndex, candidate }) => {
    return firebase.addPairIceCandidate(callId, pairKey, isOfferer, sdpMid, sdpMLineIndex, candidate);
  });

  ipcMain.handle('subscribe-room', (_e, callId) => {
    firebase.subscribeRoom(callId);
  });

  ipcMain.handle('unsubscribe-room', (_e, callId) => {
    firebase.unsubscribeRoom(callId);
  });

  ipcMain.handle('subscribe-pair-signal', (_e, { callId, pairKey }) => {
    firebase.subscribePairSignal(callId, pairKey);
  });

  ipcMain.handle('unsubscribe-pair-signal', (_e, { callId, pairKey }) => {
    firebase.unsubscribePairSignal(callId, pairKey);
  });

  ipcMain.handle('subscribe-pair-ice', (_e, { callId, pairKey, fromOfferer }) => {
    firebase.subscribePairIce(callId, pairKey, fromOfferer);
  });

  ipcMain.handle('unsubscribe-pair-ice', (_e, { callId, pairKey, fromOfferer }) => {
    firebase.unsubscribePairIce(callId, pairKey, fromOfferer);
  });

  ipcMain.handle('focus-incoming-window', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
      mainWindow.flashFrame(true);
    }
  });
}
