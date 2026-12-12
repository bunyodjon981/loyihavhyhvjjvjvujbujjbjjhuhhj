const { contextBridge, ipcRenderer } = require('electron');

function onEvent(channel, cb) {
  const listener = (_event, data) => cb(data);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('aloqa', {
  getInitialSnapshot: () => ipcRenderer.invoke('get-initial-snapshot'),
  checkNetwork: () => ipcRenderer.invoke('check-network'),
  checkNumber: (phone) => ipcRenderer.invoke('check-number', phone),
  registerNumber: (args) => ipcRenderer.invoke('register-number', args),
  loginWithPassword: (args) => ipcRenderer.invoke('login-password', args),
  logout: () => ipcRenderer.invoke('logout'),

  saveContact: (phone, name) => ipcRenderer.invoke('save-contact', { phone, name }),
  autoSaveContact: (phone, name) => ipcRenderer.invoke('auto-save-contact', { phone, name }),
  deleteContact: (phone) => ipcRenderer.invoke('delete-contact', phone),
  deleteCallHistory: (callId) => ipcRenderer.invoke('delete-history', callId),
  upsertCallHistory: (item) => ipcRenderer.invoke('upsert-history', item),

  openChat: (peerPhone) => ipcRenderer.invoke('open-chat', peerPhone),
  getMessages: (peerPhone) => ipcRenderer.invoke('get-messages', peerPhone),
  sendMessage: (peerPhone, text) => ipcRenderer.invoke('send-message', { peerPhone, text }),
  getUserProfile: (phone) => ipcRenderer.invoke('get-user-profile', phone),

  createOutgoingCall: (args) => ipcRenderer.invoke('create-outgoing-call', args),
  inviteParticipant: (args) => ipcRenderer.invoke('invite-participant', args),
  updateParticipantStatus: (args) => ipcRenderer.invoke('update-participant-status', args),
  updateIncomingStatus: (args) => ipcRenderer.invoke('update-incoming-status', args),
  updateRoomStatus: (args) => ipcRenderer.invoke('update-room-status', args),
  writePairOffer: (args) => ipcRenderer.invoke('write-pair-offer', args),
  writePairAnswer: (args) => ipcRenderer.invoke('write-pair-answer', args),
  addPairIce: (args) => ipcRenderer.invoke('add-pair-ice', args),

  subscribeRoom: (callId) => ipcRenderer.invoke('subscribe-room', callId),
  unsubscribeRoom: (callId) => ipcRenderer.invoke('unsubscribe-room', callId),
  subscribePairSignal: (callId, pairKey) => ipcRenderer.invoke('subscribe-pair-signal', { callId, pairKey }),
  unsubscribePairSignal: (callId, pairKey) => ipcRenderer.invoke('unsubscribe-pair-signal', { callId, pairKey }),
  subscribePairIce: (callId, pairKey, fromOfferer) => ipcRenderer.invoke('subscribe-pair-ice', { callId, pairKey, fromOfferer }),
  unsubscribePairIce: (callId, pairKey, fromOfferer) => ipcRenderer.invoke('unsubscribe-pair-ice', { callId, pairKey, fromOfferer }),
  focusIncomingWindow: () => ipcRenderer.invoke('focus-incoming-window'),

  onNetworkStatus: (cb) => onEvent('network-status', cb),
  onRegisteredUsers: (cb) => onEvent('registered-users', cb),
  onLocalSnapshot: (cb) => onEvent('local-snapshot', cb),
  onMessagesUpdated: (cb) => onEvent('messages-updated', cb),
  onIncomingCall: (cb) => onEvent('incoming-call', cb),
  onRoomSnapshot: (cb) => onEvent('room-snapshot', cb),
  onPairSignal: (cb) => onEvent('pair-signal', cb),
  onPairIce: (cb) => onEvent('pair-ice', cb)
});
