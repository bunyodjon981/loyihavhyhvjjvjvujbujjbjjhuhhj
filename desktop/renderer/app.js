(function () {
  const COUNTRIES = [
    { code: 'UZB', titleUz: 'Oʻzbekiston', dialPrefix: '+998', flagEmoji: '🇺🇿', sampleHint: '1234567' },
    { code: 'USA', titleUz: 'AQSH', dialPrefix: '+1', flagEmoji: '🇺🇸', sampleHint: '5551234567' },
    { code: 'RUS', titleUz: 'Rossiya', dialPrefix: '+7', flagEmoji: '🇷🇺', sampleHint: '9001234567' }
  ];
  const MAX_GROUP = 10;

  // Inline Material Rounded SVG icons
  const ICONS = {
    call: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.21 2.2z"/></svg>',
    callEnd: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08a.996.996 0 010-1.41C3.27 8.69 7.42 7 12 7s8.73 1.69 11.71 4.67c.39.39.39 1.02 0 1.41l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.1-.7-.28-.79-.74-1.68-1.36-2.66-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z"/></svg>',
    videocam: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>',
    videocamOff: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z"/></svg>',
    history: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M13 3a9 9 0 00-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0013 21a9 9 0 000-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>',
    chat: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>',
    logout: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>',
    cloudOff: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M19.35 10.04A7.49 7.49 0 0012 4c-1.48 0-2.85.43-4.01 1.17l1.46 1.46C10.21 6.23 11.08 6 12 6c3.04 0 5.5 2.46 5.5 5.5v.5H19c1.66 0 3 1.34 3 3 0 1.13-.64 2.11-1.56 2.62l1.45 1.45C23.16 18.16 24 16.68 24 15c0-2.64-2.05-4.78-4.65-4.96zM3 5.27l2.75 2.74C2.56 8.15 0 10.77 0 14c0 3.31 2.69 6 6 6h11.73l2 2 1.27-1.27L4.27 4 3 5.27z"/></svg>',
    backspace: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M22 3H7c-.69 0-1.23.35-1.59.88L0 12l5.41 8.11c.36.53.9.89 1.59.89h15c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-3 12.59L17.59 17 14 13.41 10.41 17 9 15.59 12.59 12 9 8.41 10.41 7 14 10.59 17.59 7 19 8.41 15.41 12 19 15.59z"/></svg>',
    personAdd: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>',
    add: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
    edit: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>',
    del: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
    back: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
    send: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>',
    mic: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/></svg>',
    micOff: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z"/></svg>',
    speaker: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>',
    phoneInTalk: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M20 15.5c-1.25 0-2.45-.2-3.57-.57a1 1 0 00-1.02.24l-2.2 2.2a15.05 15.05 0 01-6.59-6.59l2.2-2.21a1 1 0 00.25-1.02A11.36 11.36 0 018.5 4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.5c0-.55-.45-1-1-1zM19 12h2a9 9 0 00-9-9v2c3.87 0 7 3.13 7 7zm-4 0h2c0-2.76-2.24-5-5-5v2c1.66 0 3 1.34 3 3z"/></svg>',
    cameraSwitch: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M9 3L7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2h-3.17L15 3H9zm3 15c-2.76 0-5-2.24-5-5h2l-2.5-2.5L4 13h2c0 3.87 3.13 7 7 7 1.38 0 2.67-.4 3.76-1.09l-1.46-1.46c-.7.35-1.48.55-2.3.55zm5-5c0-3.87-3.13-7-7-7-1.38 0-2.67.4-3.76 1.09l1.46 1.46c.7-.35 1.48-.55 2.3-.55 2.76 0 5 2.24 5 5h-2l2.5 2.5L20 13h-2z"/></svg>',
    eye: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>',
    eyeOff: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 001 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27z"/></svg>',
    callMade: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M9 5v2h6.59L4 18.59 5.41 20 17 8.41V15h2V5z"/></svg>',
    callReceived: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M20 5.41L18.59 4 7 15.59V9H5v10h10v-2H8.41z"/></svg>',
    callMissed: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M19.59 7L12 14.59 6.41 9H11V7H3v8h2v-4.59l7 7 9-9z"/></svg>'
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizePhone(raw) {
    const cleaned = String(raw || '').trim().replace(/[^+0-9]/g, '');
    if (!cleaned) return '';
    return cleaned.startsWith('+') ? '+' + cleaned.slice(1).replace(/\+/g, '') : '+' + cleaned;
  }

  function buildFullNumber(country, digits) {
    const clean = String(digits || '').replace(/\D/g, '');
    return clean ? `${country.dialPrefix}${clean}` : '';
  }

  function isValidNumber(norm) {
    if (!norm || !norm.startsWith('+')) return false;
    const d = norm.slice(1);
    return d.length >= 6 && d.length <= 15 && /^\d+$/.test(d);
  }

  function formatPhone(phone) {
    const n = normalizePhone(phone);
    if (n.startsWith('+998') && n.length > 4) return `+998 ${n.slice(4)}`;
    if (n.startsWith('+1') && n.length > 2) return `+1 ${n.slice(2)}`;
    if (n.startsWith('+7') && n.length > 2) return `+7 ${n.slice(2)}`;
    return n;
  }

  function chatPairKey(a, b) {
    const na = normalizePhone(a);
    const nb = normalizePhone(b);
    return na <= nb ? `${na}_${nb}` : `${nb}_${na}`;
  }

  function formatDuration(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function formatTime(ts, withDate = false) {
    if (!ts) return '';
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    if (!withDate) return `${hh}:${mm}`;
    const dd = String(d.getDate()).padStart(2, '0');
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}.${mo} ${hh}:${mm}`;
  }

  const state = {
    session: { phoneNumber: '', countryCode: 'UZB', displayName: '', isLoggedIn: false },
    isOnline: true,
    registeredUsers: [],
    savedContacts: [],
    callHistory: [],
    chatThreads: [],

    tab: 'DIALER',
    historySubTab: 0,
    dialedNumber: '+998',
    activeChatPeer: null,
    activeMessages: [],
    chatDraft: '',

    auth: {
      step: 'ENTER_NUMBER',
      country: COUNTRIES[0],
      digits: '',
      password: '',
      confirmPassword: '',
      displayName: '',
      existingAccountName: '',
      showPassword: false,
      errorMessage: null,
      isSubmitting: false
    },

    modal: null, // { type: 'CALL_MODE'|'SAVE_CONTACT'|'NEW_CHAT'|'ACCOUNT'|'ADD_PARTICIPANT', ... }

    call: {
      callId: '',
      myPhone: '',
      peerPhone: '',
      peerName: '',
      callType: 'audio',
      isOutgoing: true,
      phase: 'IDLE',
      participants: [],
      isMuted: false,
      isSpeakerOn: false,
      isCameraEnabled: true,
      elapsedSeconds: 0,
      statusMessage: ''
    }
  };

  let snackbarTimer = null;
  function showToast(msg) {
    const el = document.getElementById('snackbar');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(snackbarTimer);
    snackbarTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  // Call Controller state & signaling
  let currentIncomingCallId = '';
  let lastEndedCallId = '';
  let callStartedAtMs = 0;
  let timerInterval = null;
  let ringTimeout = null;
  const activePeers = new Set();
  const sentOffers = new Set();
  const handledOffers = new Set();
  const handledAnswers = new Set();

  function activeParticipantCount() {
    const cnt = state.call.participants.filter(
      (p) => p.status === 'joined' || p.status === 'ringing'
    ).length;
    return Math.max(cnt, state.call.phase === 'IDLE' ? 0 : 1);
  }

  function callStatusSubtitle() {
    const c = state.call;
    switch (c.phase) {
      case 'DIALING': return c.statusMessage || 'Raqam tekshirilmoqda…';
      case 'RINGING': return 'Chaqirilmoqda… (dud-dud)';
      case 'INCOMING': return c.callType === 'video' ? 'Video qoʻngʻiroq kelmoqda…' : 'Qoʻngʻiroq kelmoqda…';
      case 'CONNECTING': return 'Ulanmoqda…';
      case 'CONNECTED': {
        const mode = c.isSpeakerOn ? 'Diktafon' : 'Oddiy ovoz';
        return `${formatDuration(c.elapsedSeconds)} • ${mode}`;
      }
      default: return '';
    }
  }

  async function startOutgoingCall(rawTargetPhone, callType) {
    if (state.call.phase !== 'IDLE') {
      showToast('Hozir boshqa qoʻngʻiroq faol');
      return;
    }
    const targetPhone = normalizePhone(rawTargetPhone);
    if (!isValidNumber(targetPhone)) {
      showToast('Toʻgʻri telefon raqamini kiriting');
      return;
    }
    const onlineNow = await window.aloqa.checkNetwork();
    if (!onlineNow) {
      showToast('Internet aloqasi yoʻq. Qoʻngʻiroq qilish uchun internetni yoqing.');
      return;
    }
    if (!state.session.isLoggedIn) {
      showToast('Avval raqam bilan tizimga kiring');
      return;
    }
    if (targetPhone === state.session.phoneNumber) {
      showToast('Oʻzingizning raqamingizga qoʻngʻiroq qila olmaysiz');
      return;
    }

    const saved = state.savedContacts.find((c) => c.phoneNumber === targetPhone);
    state.call = {
      callId: '',
      myPhone: state.session.phoneNumber,
      peerPhone: targetPhone,
      peerName: (saved && saved.displayName) || formatPhone(targetPhone),
      callType,
      isOutgoing: true,
      phase: 'DIALING',
      participants: [],
      isMuted: false,
      isSpeakerOn: callType === 'video',
      isCameraEnabled: callType === 'video',
      elapsedSeconds: 0,
      statusMessage: 'Raqam tekshirilmoqda…'
    };
    renderCallOverlay();

    const peerProfile = await window.aloqa.getUserProfile(targetPhone);
    if (!peerProfile) {
      resetCallState();
      showToast('Bu raqam hali Aloqa tizimida ochilmagan');
      return;
    }

    const peerDisplay = (saved && saved.displayName) || peerProfile.displayName;
    const myName = state.session.displayName || state.session.phoneNumber;
    await window.aloqa.autoSaveContact(targetPhone, peerDisplay);
    await window.AloqaWebRtc.startMediaSession(callType, callType === 'video');

    const callId = await window.aloqa.createOutgoingCall({
      callerPhone: state.session.phoneNumber,
      callerName: myName,
      calleePhone: targetPhone,
      calleeName: peerDisplay,
      callType
    });

    clearPeerTracking();
    callStartedAtMs = Date.now();
    state.call = {
      ...state.call,
      callId,
      peerName: peerDisplay,
      phase: 'RINGING',
      statusMessage: 'Chaqirilmoqda…'
    };
    renderCallOverlay();

    window.AloqaTonePlayer.startRingback();
    window.aloqa.subscribeRoom(callId);

    clearTimeout(ringTimeout);
    ringTimeout = setTimeout(() => {
      if (state.call.callId === callId && (state.call.phase === 'RINGING' || state.call.phase === 'DIALING')) {
        lastEndedCallId = callId;
        window.aloqa.updateRoomStatus({ callId, status: 'missed' });
        window.aloqa.updateIncomingStatus({ targetPhone, status: 'missed' });
        saveCallHistoryRecord(state.call, 'OUTGOING', 0);
        showToast('Abonent javob bermadi');
        resetCallState();
      }
    }, 45000);
  }

  async function addParticipantToCall(rawTargetPhone) {
    const c = state.call;
    if (c.phase === 'IDLE' || c.phase === 'INCOMING' || !c.callId) return;
    const targetPhone = normalizePhone(rawTargetPhone);
    if (!isValidNumber(targetPhone)) {
      showToast('Toʻgʻri telefon raqamini kiriting');
      return;
    }
    if (targetPhone === c.myPhone) {
      showToast('Siz allaqachon ushbu qoʻngʻiroqdasiz');
      return;
    }
    const already = c.participants.some(
      (p) => p.phoneNumber === targetPhone && (p.status === 'joined' || p.status === 'ringing')
    );
    if (already) {
      showToast('Bu raqam allaqachon qoʻngʻiroqqa qoʻshilgan');
      return;
    }
    if (activeParticipantCount() >= MAX_GROUP) {
      showToast('Eng koʻpi bilan 10 tagacha odam qoʻshish mumkin');
      return;
    }
    const onlineNow = await window.aloqa.checkNetwork();
    if (!onlineNow) {
      showToast('Internet aloqasi yoʻq');
      return;
    }
    const profile = await window.aloqa.getUserProfile(targetPhone);
    if (!profile) {
      showToast('Bu raqam hali Aloqa tizimida ochilmagan');
      return;
    }
    const saved = state.savedContacts.find((x) => x.phoneNumber === targetPhone);
    const targetName = (saved && saved.displayName) || profile.displayName;
    const myName = state.session.displayName || state.session.phoneNumber;
    await window.aloqa.inviteParticipant({
      callId: c.callId,
      inviterPhone: state.session.phoneNumber,
      inviterName: myName,
      targetPhone,
      targetName,
      callType: c.callType
    });
    showToast(`${formatPhone(targetPhone)} chaqirilmoqda…`);
  }

  async function onIncomingCallPayload(payload) {
    if (!payload || !payload.callId) return;
    const age = Date.now() - (payload.timestamp || 0);
    if (payload.status === 'ringing' && age >= -30000 && age <= 90000) {
      currentIncomingCallId = payload.callId;
      if (payload.callId === lastEndedCallId) return;
      if (state.call.callId === payload.callId && state.call.phase !== 'IDLE') return;

      if (state.call.phase !== 'IDLE') {
        await window.aloqa.updateParticipantStatus({
          callId: payload.callId,
          phone: state.session.phoneNumber,
          displayName: null,
          status: 'declined'
        });
        await window.aloqa.updateIncomingStatus({
          targetPhone: state.session.phoneNumber,
          status: 'declined'
        });
        return;
      }

      const saved = state.savedContacts.find((c) => c.phoneNumber === payload.callerPhone);
      const peerDisplay = (saved && saved.displayName) || payload.callerName || formatPhone(payload.callerPhone);
      await window.aloqa.autoSaveContact(payload.callerPhone, peerDisplay);

      clearPeerTracking();
      callStartedAtMs = Date.now();
      state.call = {
        callId: payload.callId,
        myPhone: state.session.phoneNumber,
        peerPhone: payload.callerPhone,
        peerName: peerDisplay,
        callType: payload.callType,
        isOutgoing: false,
        phase: 'INCOMING',
        participants: [],
        isMuted: false,
        isSpeakerOn: payload.callType === 'video',
        isCameraEnabled: payload.callType === 'video',
        elapsedSeconds: 0,
        statusMessage: payload.callType === 'video' ? 'Kiruvchi video qoʻngʻiroq' : 'Kiruvchi oddiy qoʻngʻiroq'
      };
      renderCallOverlay();
      window.AloqaTonePlayer.startIncomingRingtone();
      window.aloqa.focusIncomingWindow();
      window.aloqa.subscribeRoom(payload.callId);
    } else if (
      payload.callId === currentIncomingCallId &&
      ['ended', 'missed', 'declined'].includes(payload.status)
    ) {
      onIncomingCancelledRemotely(payload.callId);
    }
  }

  function onIncomingCancelledRemotely(callId) {
    if (state.call.callId === callId && state.call.phase === 'INCOMING') {
      lastEndedCallId = callId;
      window.AloqaTonePlayer.stopAll();
      saveCallHistoryRecord(state.call, 'MISSED', 0);
      resetCallState();
    }
  }

  async function answerIncomingCall() {
    const c = state.call;
    if (c.phase !== 'INCOMING' || !c.callId) return;
    window.AloqaTonePlayer.stopAll();
    const myPhone = state.session.phoneNumber;
    const myName = state.session.displayName || formatPhone(myPhone);

    state.call = { ...c, myPhone, phase: 'CONNECTING', statusMessage: 'Ulanmoqda…' };
    renderCallOverlay();

    await window.AloqaWebRtc.startMediaSession(c.callType, c.callType === 'video');
    await window.aloqa.updateParticipantStatus({
      callId: c.callId,
      phone: myPhone,
      displayName: myName,
      status: 'joined'
    });
    await window.aloqa.updateIncomingStatus({ targetPhone: myPhone, status: 'accepted' });
    window.aloqa.subscribeRoom(c.callId);
  }

  async function declineIncomingCall() {
    const c = state.call;
    if (!c.callId) return;
    lastEndedCallId = c.callId;
    window.AloqaTonePlayer.stopAll();
    await window.aloqa.updateParticipantStatus({
      callId: c.callId,
      phone: state.session.phoneNumber,
      displayName: null,
      status: 'declined'
    });
    await window.aloqa.updateIncomingStatus({ targetPhone: state.session.phoneNumber, status: 'declined' });
    saveCallHistoryRecord(c, 'MISSED', 0);
    resetCallState();
  }

  async function endCurrentCall(reason = 'Qoʻngʻiroq tugatildi') {
    const c = state.call;
    if (c.phase === 'IDLE') return;
    const myPhone = state.session.phoneNumber;
    const callId = c.callId;

    if (callId) {
      lastEndedCallId = callId;
      await window.aloqa.updateParticipantStatus({
        callId,
        phone: myPhone,
        displayName: null,
        status: 'left'
      });

      const remaining = c.participants.filter(
        (p) => p.phoneNumber !== myPhone && (p.status === 'joined' || p.status === 'ringing')
      );
      const anyJoined = remaining.some((p) => p.status === 'joined');
      if (!anyJoined) {
        const roomStatus = c.phase === 'RINGING' || c.phase === 'DIALING' ? 'missed' : 'ended';
        await window.aloqa.updateRoomStatus({ callId, status: roomStatus });
        for (const p of remaining.filter((x) => x.status === 'ringing')) {
          await window.aloqa.updateIncomingStatus({ targetPhone: p.phoneNumber, status: roomStatus });
        }
        if (c.isOutgoing && c.peerPhone) {
          await window.aloqa.updateIncomingStatus({ targetPhone: c.peerPhone, status: roomStatus });
        }
      }
    }

    const dir = c.isOutgoing ? 'OUTGOING' : 'INCOMING';
    saveCallHistoryRecord(c, dir, c.elapsedSeconds);
    if (reason) showToast(reason);
    resetCallState();
  }

  function onRoomSnapshot(callId, snapshot) {
    if (!snapshot || state.call.callId !== callId) return;
    const myPhone = state.call.myPhone;

    if (state.call.phase === 'INCOMING') {
      const myP = snapshot.participants.find((p) => p.phoneNumber === myPhone);
      const cancelled =
        ['ended', 'missed', 'declined'].includes(snapshot.status) ||
        (myP && myP.status !== 'ringing');
      if (cancelled) {
        onIncomingCancelledRemotely(callId);
      }
      return;
    }

    const participants = snapshot.participants.map((p) => ({
      ...p,
      isConnectedMedia: window.AloqaWebRtc.connectedPeers.has(p.phoneNumber)
    }));
    state.call.participants = participants;

    const otherActiveOrRinging = participants.filter(
      (p) => p.phoneNumber !== myPhone && (p.status === 'joined' || p.status === 'ringing')
    );
    const joinedRemotes = participants.filter(
      (p) => p.phoneNumber !== myPhone && p.status === 'joined'
    );

    if (joinedRemotes.length > 0) {
      clearTimeout(ringTimeout);
      window.AloqaTonePlayer.stopAll();
      if (state.call.phase === 'RINGING') {
        state.call.phase = 'CONNECTING';
        state.call.statusMessage = 'Ulanmoqda…';
      }
    }

    joinedRemotes.forEach((remote) => connectToPeer(callId, myPhone, remote.phoneNumber));

    participants
      .filter((p) => p.phoneNumber !== myPhone && (p.status === 'left' || p.status === 'declined'))
      .forEach((dep) => cleanupPeer(dep.phoneNumber));

    const roomClosed = ['ended', 'missed', 'declined'].includes(snapshot.status);
    if (roomClosed || (participants.length >= 2 && otherActiveOrRinging.length === 0)) {
      lastEndedCallId = callId;
      const wasAnswered = state.call.elapsedSeconds > 0 || joinedRemotes.length > 0;
      const msg =
        snapshot.status === 'missed'
          ? 'Javob berilmadi'
          : !wasAnswered && state.call.isOutgoing
          ? 'Qoʻngʻiroq rad etildi'
          : 'Qoʻngʻiroq yakunlandi';
      const dir = state.call.isOutgoing ? 'OUTGOING' : 'INCOMING';
      saveCallHistoryRecord(state.call, dir, state.call.elapsedSeconds);
      showToast(msg);
      resetCallState();
      return;
    }

    renderCallOverlay();
  }

  async function connectToPeer(callId, myPhone, peerPhone) {
    if (activePeers.has(peerPhone)) return;
    activePeers.add(peerPhone);

    const pairKey = chatPairKey(myPhone, peerPhone);
    const isOfferer = myPhone < peerPhone;

    window.AloqaWebRtc.ensurePeerConnection(peerPhone, {
      onIceCandidate: (cand) => {
        window.aloqa.addPairIce({
          callId,
          pairKey,
          isOfferer,
          sdpMid: cand.sdpMid || '',
          sdpMLineIndex: cand.sdpMLineIndex || 0,
          candidate: cand.candidate
        });
      },
      onPeerConnected: () => {
        clearTimeout(ringTimeout);
        window.AloqaTonePlayer.stopAll();
        if (state.call.phase === 'IDLE') return;
        const wasConnected = state.call.phase === 'CONNECTED';
        state.call.phase = 'CONNECTED';
        state.call.statusMessage = 'Aloqa oʻrnatildi';
        state.call.participants = state.call.participants.map((p) =>
          p.phoneNumber === peerPhone ? { ...p, isConnectedMedia: true } : p
        );
        if (!wasConnected) {
          window.AloqaWebRtc.setSpeakerphoneEnabled(state.call.isSpeakerOn);
          startTimer();
        }
        renderCallOverlay();
      },
      onPeerDisconnected: () => {
        state.call.participants = state.call.participants.map((p) =>
          p.phoneNumber === peerPhone ? { ...p, isConnectedMedia: false } : p
        );
        renderCallOverlay();
      }
    });

    window.aloqa.subscribePairSignal(callId, pairKey);
    window.aloqa.subscribePairIce(callId, pairKey, !isOfferer);

    if (isOfferer && !sentOffers.has(peerPhone)) {
      sentOffers.add(peerPhone);
      const offer = await window.AloqaWebRtc.createOfferForPeer(peerPhone);
      if (offer) {
        await window.aloqa.writePairOffer({
          callId,
          pairKey,
          sdp: offer.sdp,
          type: 'offer'
        });
      }
    }
  }

  async function onPairSignal(callId, pairKey, signal) {
    if (state.call.callId !== callId || !signal) return;
    const myPhone = state.call.myPhone;
    const remote = state.call.participants.find(
      (p) => p.phoneNumber !== myPhone && chatPairKey(myPhone, p.phoneNumber) === pairKey
    );
    const peerPhone = remote ? remote.phoneNumber : state.call.peerPhone;
    if (!peerPhone) return;
    const isOfferer = myPhone < peerPhone;

    if (!isOfferer && signal.offer && signal.offer.sdp && !handledOffers.has(peerPhone)) {
      handledOffers.add(peerPhone);
      const answer = await window.AloqaWebRtc.setRemoteOfferAndCreateAnswer(
        peerPhone,
        signal.offer.type,
        signal.offer.sdp
      );
      if (answer) {
        await window.aloqa.writePairAnswer({
          callId,
          pairKey,
          sdp: answer.sdp,
          type: 'answer'
        });
      }
    }

    if (isOfferer && signal.answer && signal.answer.sdp && !handledAnswers.has(peerPhone)) {
      handledAnswers.add(peerPhone);
      await window.AloqaWebRtc.setRemoteAnswer(peerPhone, signal.answer.type, signal.answer.sdp);
    }
  }

  function onPairIce(callId, pairKey, candidate) {
    if (state.call.callId !== callId) return;
    const myPhone = state.call.myPhone;
    const remote = state.call.participants.find(
      (p) => p.phoneNumber !== myPhone && chatPairKey(myPhone, p.phoneNumber) === pairKey
    );
    const peerPhone = remote ? remote.phoneNumber : state.call.peerPhone;
    if (peerPhone) {
      window.AloqaWebRtc.addRemoteIceCandidate(peerPhone, candidate);
    }
  }

  function cleanupPeer(peerPhone) {
    const myPhone = state.call.myPhone;
    const callId = state.call.callId;
    if (callId && myPhone) {
      const pairKey = chatPairKey(myPhone, peerPhone);
      const isOfferer = myPhone < peerPhone;
      window.aloqa.unsubscribePairSignal(callId, pairKey);
      window.aloqa.unsubscribePairIce(callId, pairKey, !isOfferer);
    }
    activePeers.delete(peerPhone);
    sentOffers.delete(peerPhone);
    handledOffers.delete(peerPhone);
    handledAnswers.delete(peerPhone);
    window.AloqaWebRtc.removePeer(peerPhone);
  }

  function clearPeerTracking() {
    for (const peerPhone of Array.from(activePeers)) {
      cleanupPeer(peerPhone);
    }
    activePeers.clear();
    sentOffers.clear();
    handledOffers.clear();
    handledAnswers.clear();
  }

  function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      if (state.call.phase !== 'CONNECTED') return;
      state.call.elapsedSeconds += 1;
      const subEl = document.getElementById('call-status-subtitle');
      if (subEl) subEl.textContent = callStatusSubtitle();
    }, 1000);
  }

  function saveCallHistoryRecord(callObj, direction, durationSeconds) {
    if (!callObj.callId || !callObj.peerPhone) return;
    const display = callObj.peerName || formatPhone(callObj.peerPhone);
    window.aloqa.autoSaveContact(callObj.peerPhone, display);
    window.aloqa.upsertCallHistory({
      callId: callObj.callId,
      peerPhone: callObj.peerPhone,
      peerName: display,
      direction,
      callType: callObj.callType,
      timestamp: callStartedAtMs > 0 ? callStartedAtMs : Date.now(),
      durationSeconds
    });
  }

  function resetCallState() {
    if (state.call.callId) {
      window.aloqa.unsubscribeRoom(state.call.callId);
    }
    clearInterval(timerInterval);
    clearTimeout(ringTimeout);
    timerInterval = null;
    ringTimeout = null;
    clearPeerTracking();
    window.AloqaTonePlayer.stopAll();
    window.AloqaWebRtc.releaseSession();
    state.call = {
      callId: '',
      myPhone: '',
      peerPhone: '',
      peerName: '',
      callType: 'audio',
      isOutgoing: true,
      phase: 'IDLE',
      participants: [],
      isMuted: false,
      isSpeakerOn: false,
      isCameraEnabled: true,
      elapsedSeconds: 0,
      statusMessage: ''
    };
    if (state.modal && state.modal.type === 'ADD_PARTICIPANT') {
      state.modal = null;
      renderModal();
    }
    renderCallOverlay();
  }

  // Badge helper
  function onlineBadgeHtml(isOnline) {
    return `<span class="online-badge ${isOnline ? 'is-online' : 'is-offline'}">
      <span class="online-badge-dot"></span>
      <span>${isOnline ? 'Onlayn' : 'Oflayn'}</span>
    </span>`;
  }

  // Auth Actions
  async function checkNumberAndProceed() {
    const fullPhone = buildFullNumber(state.auth.country, state.auth.digits);
    if (!isValidNumber(fullPhone)) {
      state.auth.errorMessage = 'Iltimos, toʻgʻri telefon raqamini kiriting';
      render();
      return;
    }
    const online = await window.aloqa.checkNetwork();
    if (!online) {
      state.auth.errorMessage = 'Raqam olish va kirish uchun internetni yoqing';
      render();
      return;
    }
    state.auth.step = 'CHECKING_NUMBER';
    state.auth.errorMessage = null;
    render();

    const res = await window.aloqa.checkNumber(fullPhone);
    if (res.status === 'available') {
      state.auth.step = 'CREATE_PASSWORD';
    } else if (res.status === 'registered') {
      state.auth.step = 'ENTER_PASSWORD';
      state.auth.existingAccountName = res.displayName || formatPhone(fullPhone);
    } else {
      state.auth.step = 'ENTER_NUMBER';
      state.auth.errorMessage = res.message || 'Raqamni tekshirib boʻlmadi';
    }
    render();
  }

  async function submitPasswordAndEnter() {
    const a = state.auth;
    if (a.password.length < 4) {
      a.errorMessage = 'Parol kamida 4 ta belgidan iborat boʻlishi kerak';
      render();
      return;
    }
    if (a.step === 'CREATE_PASSWORD' && a.confirmPassword && a.password !== a.confirmPassword) {
      a.errorMessage = 'Parollar bir xil emas';
      render();
      return;
    }
    const fullPhone = buildFullNumber(a.country, a.digits);
    a.isSubmitting = true;
    a.errorMessage = null;
    render();

    const res =
      a.step === 'CREATE_PASSWORD'
        ? await window.aloqa.registerNumber({
            phone: fullPhone,
            countryCode: a.country.code,
            password: a.password,
            displayName: a.displayName
          })
        : await window.aloqa.loginWithPassword({
            phone: fullPhone,
            password: a.password
          });

    a.isSubmitting = false;
    if (!res.ok) {
      a.errorMessage = res.error || 'Xatolik yuz berdi';
    } else {
      state.auth.step = 'ENTER_NUMBER';
      state.auth.password = '';
      state.auth.confirmPassword = '';
      state.auth.displayName = '';
      state.auth.errorMessage = null;
    }
    render();
  }

  // Rendering
  function render() {
    const root = document.getElementById('app');
    if (!state.session.isLoggedIn) {
      root.innerHTML = renderAuthHtml();
      bindAuthEvents();
      return;
    }

    const totalUnread = state.chatThreads.reduce((acc, t) => acc + (t.unreadCount || 0), 0);
    const tabs = [
      { id: 'DIALER', label: 'Telefon qilish', icon: ICONS.call },
      { id: 'HISTORY', label: 'Tarixlar', icon: ICONS.history },
      {
        id: 'MESSAGES',
        label: totalUnread > 0 ? `Xabarlar (${totalUnread})` : 'Xabarlar',
        icon: ICONS.chat
      }
    ];

    let bodyHtml = '';
    if (state.tab === 'DIALER') bodyHtml = renderDialerHtml();
    else if (state.tab === 'HISTORY') bodyHtml = renderHistoryHtml();
    else bodyHtml = renderMessagesHtml();

    root.innerHTML = `
      <div class="app-shell">
        <nav class="nav-rail">
          ${tabs
            .map(
              (t) => `<button class="nav-rail-btn ${state.tab === t.id ? 'active' : ''}" data-nav="${t.id}">
                <div class="nav-pill">${t.icon}</div>
                <div class="nav-label">${esc(t.label)}</div>
              </button>`
            )
            .join('')}
        </nav>

        <div class="main-column">
          <header class="top-bar">
            <div>
              <div class="top-bar-title">Aloqa</div>
              <div class="top-bar-sub">
                <span class="status-dot ${state.isOnline ? 'online' : 'offline'}"></span>
                <span class="mono" style="font-size:12px;font-weight:700;color:var(--primary)">${esc(formatPhone(state.session.phoneNumber))}</span>
                <span style="font-size:12px;color:var(--on-surface-variant)">${state.isOnline ? '• Onlayn' : '• Oflayn'}</span>
              </div>
            </div>
            <button class="icon-btn" id="btn-account" title="Hisobdan chiqish">${ICONS.logout}</button>
          </header>

          ${
            !state.isOnline
              ? `<div class="offline-banner">
                  <span style="color:var(--warning);display:flex">${ICONS.cloudOff}</span>
                  <span>Oflayn rejim — qoʻngʻiroq qilish uchun internet kerak</span>
                </div>`
              : ''
          }

          <main class="content-area">${bodyHtml}</main>
        </div>

        <nav class="nav-bottom">
          ${tabs
            .map(
              (t) => `<button class="nav-rail-btn ${state.tab === t.id ? 'active' : ''}" data-nav="${t.id}">
                <div class="nav-pill">${t.icon}</div>
                <div class="nav-label">${esc(t.label)}</div>
              </button>`
            )
            .join('')}
        </nav>
      </div>
    `;

    bindMainEvents();
    if (state.tab === 'MESSAGES' && state.activeChatPeer) {
      const box = document.getElementById('chat-messages-box');
      if (box) box.scrollTop = box.scrollHeight;
    }
  }

  function renderAuthHtml() {
    const a = state.auth;
    const preview = buildFullNumber(a.country, a.digits);
    let cardHtml = '';

    if (a.step === 'ENTER_NUMBER') {
      cardHtml = `
        <div class="card-h2">Raqam tanlang</div>
        <div class="muted-text">Davlat kodini tanlang va oʻz nomingizga istalgan raqam yozing (masalan: ${esc(a.country.dialPrefix)} ${esc(a.country.sampleHint)})</div>
        <div class="country-row">
          ${COUNTRIES.map(
            (c) => `<button class="country-chip ${c.code === a.country.code ? 'selected' : ''}" data-auth-country="${c.code}">
              <div class="country-chip-code">${c.flagEmoji} ${c.code}</div>
              <div class="country-chip-dial mono">${c.dialPrefix}</div>
            </button>`
          ).join('')}
        </div>
        <div class="input-group">
          <label class="input-label">Telefon raqami</label>
          <div class="input-wrap">
            <span class="input-prefix-badge mono">${esc(a.country.dialPrefix)}</span>
            <input id="auth-digits" class="input-field mono" type="text" placeholder="${esc(a.country.sampleHint)}" value="${esc(a.digits)}" />
          </div>
        </div>
        ${a.digits ? `<div class="preview-phone mono">Sizning raqamingiz: ${esc(formatPhone(preview))}</div>` : ''}
        ${a.errorMessage ? `<div class="error-text">${esc(a.errorMessage)}</div>` : ''}
        <button id="btn-check-number" class="btn-primary">Kirish</button>
      `;
    } else if (a.step === 'CHECKING_NUMBER') {
      cardHtml = `
        <div class="checking-box">
          <div class="spinner"></div>
          <div class="card-h2">Raqam olinmoqda…</div>
          <div class="mono" style="color:var(--primary);font-weight:700;font-size:18px">${esc(formatPhone(preview))}</div>
        </div>
      `;
    } else {
      const isNew = a.step === 'CREATE_PASSWORD';
      cardHtml = `
        <div style="display:flex;align-items:center;gap:10px">
          <button class="icon-btn" id="btn-auth-back">${ICONS.back}</button>
          <div>
            <div class="card-h2" style="font-size:20px">${isNew ? 'Raqamga parol yarating' : 'Parolingizni kiriting'}</div>
            <div class="mono" style="color:var(--primary);font-size:13px;font-weight:700">${esc(formatPhone(preview))}</div>
          </div>
        </div>
        <div class="muted-text">
          ${
            isNew
              ? 'Bu raqam boʻsh ekan! Uni oʻz nomingizga olish uchun yangi parol yarating.'
              : `Bu raqam avval ochilgan (${esc(a.existingAccountName)}). Kirish uchun parolni yozing.`
          }
        </div>
        ${
          isNew
            ? `<div class="input-group">
                <label class="input-label">Ismingiz (ixtiyoriy)</label>
                <div class="input-wrap">
                  <input id="auth-display-name" class="input-field" type="text" value="${esc(a.displayName)}" />
                </div>
              </div>`
            : ''
        }
        <div class="input-group">
          <label class="input-label">${isNew ? 'Yangi parol' : 'Parol'}</label>
          <div class="input-wrap">
            <input id="auth-password" class="input-field" type="${a.showPassword ? 'text' : 'password'}" value="${esc(a.password)}" />
            <button class="icon-btn" id="btn-toggle-pw" style="width:36px;height:36px">${a.showPassword ? ICONS.eyeOff : ICONS.eye}</button>
          </div>
        </div>
        ${
          isNew
            ? `<div class="input-group">
                <label class="input-label">Parolni tasdiqlang (ixtiyoriy)</label>
                <div class="input-wrap">
                  <input id="auth-confirm-pw" class="input-field" type="${a.showPassword ? 'text' : 'password'}" value="${esc(a.confirmPassword)}" />
                </div>
              </div>`
            : ''
        }
        ${a.errorMessage ? `<div class="error-text">${esc(a.errorMessage)}</div>` : ''}
        <button id="btn-submit-pw" class="btn-primary" ${a.isSubmitting ? 'disabled' : ''}>
          ${a.isSubmitting ? '<span class="spinner spinner-sm"></span>' : ''}
          <span>${isNew ? 'Raqamni olish va kirish' : 'Kirish'}</span>
        </button>
      `;
    }

    return `
      <div class="auth-screen">
        <div class="auth-container">
          <div class="auth-logo">${ICONS.call}</div>
          <div class="auth-title">Aloqa</div>
          <div class="auth-subtitle">Onlayn ovozli, video qoʻngʻiroqlar va xabarlar</div>
          <div class="auth-card">${cardHtml}</div>
        </div>
      </div>
    `;
  }

  function bindAuthEvents() {
    document.querySelectorAll('[data-auth-country]').forEach((btn) => {
      btn.onclick = () => {
        const c = COUNTRIES.find((x) => x.code === btn.dataset.authCountry);
        if (c) {
          state.auth.country = c;
          state.auth.errorMessage = null;
          render();
        }
      };
    });

    const digitsEl = document.getElementById('auth-digits');
    if (digitsEl) {
      digitsEl.focus();
      digitsEl.setSelectionRange(digitsEl.value.length, digitsEl.value.length);
      digitsEl.oninput = (e) => {
        const clean = e.target.value.replace(/\D/g, '').slice(0, 12);
        state.auth.digits = clean;
        state.auth.errorMessage = null;
        if (e.target.value !== clean) e.target.value = clean;
        const previewEl = document.querySelector('.preview-phone');
        const full = buildFullNumber(state.auth.country, clean);
        if (clean) {
          if (previewEl) previewEl.textContent = `Sizning raqamingiz: ${formatPhone(full)}`;
          else render();
        } else if (previewEl) {
          render();
        }
      };
      digitsEl.onkeydown = (e) => {
        if (e.key === 'Enter') checkNumberAndProceed();
      };
    }

    const checkBtn = document.getElementById('btn-check-number');
    if (checkBtn) checkBtn.onclick = checkNumberAndProceed;

    const backBtn = document.getElementById('btn-auth-back');
    if (backBtn) {
      backBtn.onclick = () => {
        state.auth.step = 'ENTER_NUMBER';
        state.auth.password = '';
        state.auth.confirmPassword = '';
        state.auth.errorMessage = null;
        render();
      };
    }

    const nameEl = document.getElementById('auth-display-name');
    if (nameEl) nameEl.oninput = (e) => { state.auth.displayName = e.target.value; };

    const pwEl = document.getElementById('auth-password');
    if (pwEl) {
      pwEl.oninput = (e) => { state.auth.password = e.target.value; state.auth.errorMessage = null; };
      pwEl.onkeydown = (e) => { if (e.key === 'Enter') submitPasswordAndEnter(); };
    }

    const cpwEl = document.getElementById('auth-confirm-pw');
    if (cpwEl) {
      cpwEl.oninput = (e) => { state.auth.confirmPassword = e.target.value; state.auth.errorMessage = null; };
      cpwEl.onkeydown = (e) => { if (e.key === 'Enter') submitPasswordAndEnter(); };
    }

    const togglePw = document.getElementById('btn-toggle-pw');
    if (togglePw) {
      togglePw.onclick = () => {
        state.auth.showPassword = !state.auth.showPassword;
        render();
      };
    }

    const submitBtn = document.getElementById('btn-submit-pw');
    if (submitBtn) submitBtn.onclick = submitPasswordAndEnter;
  }

  function renderDialerHtml() {
    const norm = normalizePhone(state.dialedNumber);
    const valid = isValidNumber(norm);
    const matched = state.registeredUsers.find((u) => u.phoneNumber === norm);
    const query = state.dialedNumber.replace(/[^+0-9]/g, '');
    const suggestions =
      query.length <= 1
        ? state.registeredUsers.slice(0, 6)
        : state.registeredUsers
            .filter(
              (u) =>
                u.phoneNumber.toLowerCase().includes(query.toLowerCase()) ||
                (u.displayName || '').toLowerCase().includes(query.toLowerCase())
            )
            .slice(0, 6);

    const dialKeys = [
      ['1', ''], ['2', 'ABC'], ['3', 'DEF'],
      ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'],
      ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'],
      ['*', ''], ['0', '+'], ['#', '']
    ];

    return `
      <div class="dialer-wrap">
        <div class="dialer-inner">
          <div>
            <div class="prefix-row">
              ${COUNTRIES.map(
                (c) => `<button class="prefix-pill mono ${state.dialedNumber.startsWith(c.dialPrefix) ? 'active' : ''}" data-prefix="${c.dialPrefix}">${c.flagEmoji} ${c.dialPrefix}</button>`
              ).join('')}
            </div>

            ${
              suggestions.length > 0
                ? `<div class="suggestions-row" style="margin-top:10px">
                    ${suggestions
                      .map(
                        (u) => `<button class="suggestion-card" data-suggest="${esc(u.phoneNumber)}">
                          <div style="display:flex;align-items:center;gap:6px">
                            <span style="font-size:13px;font-weight:700">${esc(u.displayName)}</span>
                            ${onlineBadgeHtml(u.online)}
                          </div>
                          <span class="mono" style="font-size:12px;color:var(--on-surface-variant)">${esc(formatPhone(u.phoneNumber))}</span>
                        </button>`
                      )
                      .join('')}
                  </div>`
                : ''
            }
          </div>

          <div class="dial-display-box">
            <div class="dial-number-row">
              <div class="dial-number-text mono">${esc(state.dialedNumber ? formatPhone(state.dialedNumber) : '+')}</div>
              ${
                state.dialedNumber.length > 1
                  ? `<button class="icon-btn" id="btn-dial-backspace" title="Oʻchirish (ushlab tursangiz tozalaydi)">${ICONS.backspace}</button>`
                  : ''
              }
            </div>
            ${
              valid
                ? `<div style="display:flex;align-items:center;gap:10px">
                    ${matched ? onlineBadgeHtml(matched.online) : ''}
                    <button class="dial-save-chip" id="btn-dial-save">${ICONS.personAdd} <span>Saqlash</span></button>
                  </div>`
                : ''
            }
          </div>

          <div class="keypad-grid">
            ${dialKeys
              .map(
                ([d, l]) => `<button class="dial-key" data-dial-key="${d}">
                  <span class="dial-key-digit mono">${d}</span>
                  ${l ? `<span class="dial-key-letters">${l}</span>` : ''}
                </button>`
              )
              .join('')}
          </div>

          <div class="dial-actions-row">
            <button class="btn-tonal-sq" id="btn-dial-msg" ${valid ? '' : 'disabled'} title="Xabar yozish">${ICONS.chat}</button>
            <button class="btn-call-green" id="btn-dial-call" ${valid ? '' : 'disabled'}>${ICONS.call} <span>Telefon qilish</span></button>
          </div>
        </div>
      </div>
    `;
  }

  function renderHistoryHtml() {
    const sub = state.historySubTab;
    let listHtml = '';

    if (sub === 0) {
      if (state.callHistory.length === 0) {
        listHtml = `
          <div class="empty-state">
            <div class="empty-icon-circle">${ICONS.history}</div>
            <div style="font-size:16px;font-weight:700">Qoʻngʻiroqlar tarixi boʻsh</div>
            <div class="muted-text">Qoʻngʻiroq qilganingizdan yoki qabul qilganingizdan soʻng bu yerda saqlanadi</div>
          </div>`;
      } else {
        listHtml = state.callHistory
          .map((item) => {
            const online = state.registeredUsers.some((u) => u.phoneNumber === item.peerPhone && u.online);
            const dirMeta =
              item.direction === 'INCOMING'
                ? { icon: ICONS.callReceived, color: '#16a34a', bg: 'rgba(22,163,74,0.14)', label: 'Kiruvchi' }
                : item.direction === 'MISSED'
                ? { icon: ICONS.callMissed, color: '#ef4444', bg: 'rgba(239,68,68,0.14)', label: 'Oʻtkazib yuborilgan' }
                : { icon: ICONS.callMade, color: '#059669', bg: 'rgba(5,150,105,0.14)', label: 'Chiquvchi' };
            const durText = item.durationSeconds > 0 ? ` • ${formatDuration(item.durationSeconds)}` : '';
            return `
              <div class="list-card" data-call-target="${esc(item.peerPhone)}">
                <div class="avatar-circle" style="background:${dirMeta.bg};color:${dirMeta.color}">${dirMeta.icon}</div>
                <div class="card-meta">
                  <div class="card-title-row">
                    <span class="card-title">${esc(item.peerName || formatPhone(item.peerPhone))}</span>
                    ${onlineBadgeHtml(online)}
                  </div>
                  <div class="mono" style="font-size:13px;color:var(--on-surface-variant)">${esc(formatPhone(item.peerPhone))}</div>
                  <div style="font-size:12px;color:${item.direction === 'MISSED' ? 'var(--call-end)' : 'var(--on-surface-variant)'}">
                    ${item.callType === 'video' ? 'Video' : 'Ovozli'} • ${dirMeta.label} • ${formatTime(item.timestamp, true)}${durText}
                  </div>
                </div>
                <button class="icon-btn" style="color:var(--primary)" data-msg-target="${esc(item.peerPhone)}">${ICONS.chat}</button>
                <button class="icon-btn" data-del-history="${esc(item.callId)}">${ICONS.del}</button>
              </div>
            `;
          })
          .join('');
      }
    } else {
      if (state.savedContacts.length === 0 && state.registeredUsers.length === 0) {
        listHtml = `
          <div class="empty-state">
            <div class="empty-icon-circle">${ICONS.personAdd}</div>
            <div style="font-size:16px;font-weight:700">Saqlangan raqamlar yoʻq</div>
            <div class="muted-text">Pastdagi + tugmasi orqali tez-tez qoʻngʻiroq qiladigan raqamlarni saqlang</div>
          </div>`;
      } else {
        if (state.savedContacts.length > 0) {
          listHtml += `<div class="section-label">Saqlangan raqamlar</div>`;
          listHtml += state.savedContacts
            .map((c) => {
              const online = state.registeredUsers.some((u) => u.phoneNumber === c.phoneNumber && u.online);
              return renderContactCard(c.phoneNumber, c.displayName, online, true);
            })
            .join('');
        }
        if (state.registeredUsers.length > 0) {
          listHtml += `<div class="section-label" style="color:var(--secondary);margin-top:8px">Aloqa foydalanuvchilari (Firebase)</div>`;
          listHtml += state.registeredUsers
            .map((u) => renderContactCard(u.phoneNumber, u.displayName, u.online, false))
            .join('');
        }
      }
    }

    return `
      <div class="page-center">
        <div class="page-column">
          <div class="segmented-row">
            <button class="seg-btn ${sub === 0 ? 'active' : ''}" data-hsub="0">Qoʻngʻiroqlar (${state.callHistory.length})</button>
            <button class="seg-btn ${sub === 1 ? 'active' : ''}" data-hsub="1">Saqlanganlar (${state.savedContacts.length})</button>
          </div>
          <div class="scroll-list">${listHtml}</div>
        </div>
        <button class="fab" id="btn-fab-add-contact" title="Raqam saqlash">${ICONS.add}</button>
      </div>
    `;
  }

  function renderContactCard(phone, name, isOnline, deletable) {
    const initial = (name || '+').charAt(0).toUpperCase();
    return `
      <div class="list-card" data-call-target="${esc(phone)}">
        <div class="avatar-circle" style="background:var(--primary-container);color:var(--on-primary-container)">${esc(initial)}</div>
        <div class="card-meta">
          <div class="card-title-row">
            <span class="card-title">${esc(name)}</span>
            ${onlineBadgeHtml(isOnline)}
          </div>
          <div class="mono" style="font-size:13px;color:var(--on-surface-variant)">${esc(formatPhone(phone))}</div>
        </div>
        <button class="icon-btn" style="color:var(--secondary)" data-msg-target="${esc(phone)}">${ICONS.chat}</button>
        <button class="icon-btn" style="color:var(--call-accept)" data-call-target="${esc(phone)}">${ICONS.call}</button>
        ${deletable ? `<button class="icon-btn" data-del-contact="${esc(phone)}">${ICONS.del}</button>` : ''}
      </div>
    `;
  }

  function renderMessagesHtml() {
    if (state.activeChatPeer) {
      const peer = state.activeChatPeer;
      const profile = state.registeredUsers.find((u) => u.phoneNumber === peer);
      const saved = state.savedContacts.find((c) => c.phoneNumber === peer);
      const title = (saved && saved.displayName) || (profile && profile.displayName) || formatPhone(peer);

      return `
        <div class="page-center">
          <div class="chat-detail">
            <div class="chat-header">
              <button class="icon-btn" id="btn-chat-back">${ICONS.back}</button>
              <div style="flex:1;min-width:0">
                <div class="card-title">${esc(title)}</div>
                <div style="display:flex;align-items:center;gap:8px">
                  <span class="mono" style="font-size:12px;color:var(--on-surface-variant)">${esc(formatPhone(peer))}</span>
                  ${onlineBadgeHtml(Boolean(profile && profile.online))}
                </div>
              </div>
              <button class="icon-btn" style="color:var(--call-accept)" id="btn-chat-audio">${ICONS.call}</button>
              <button class="icon-btn" style="color:var(--primary)" id="btn-chat-video">${ICONS.videocam}</button>
            </div>

            <div class="chat-messages" id="chat-messages-box">
              ${state.activeMessages
                .map((m) => {
                  const isMine = m.senderPhone === state.session.phoneNumber;
                  const time = formatTime(m.timestamp, false);
                  return `<div class="bubble-row ${isMine ? 'mine' : 'theirs'}">
                    <div class="bubble ${isMine ? 'mine' : 'theirs'}">
                      <div>${esc(m.text)}</div>
                      <div class="bubble-time">${isMine && m.syncStatus === 'PENDING' ? `${time} • ⏳` : time}</div>
                    </div>
                  </div>`;
                })
                .join('')}
            </div>

            <div class="chat-composer">
              <input id="chat-draft-input" class="chat-input" type="text" placeholder="Xabar yozing…" value="${esc(state.chatDraft)}" />
              <button id="btn-chat-send" class="send-circle" ${state.chatDraft.trim() ? '' : 'disabled'}>${ICONS.send}</button>
            </div>
          </div>
        </div>
      `;
    }

    let threadsHtml = '';
    if (state.chatThreads.length === 0) {
      threadsHtml = `
        <div class="empty-state">
          <div class="empty-icon-circle" style="background:var(--primary-container);color:var(--on-primary-container)">${ICONS.chat}</div>
          <div style="font-size:16px;font-weight:700">Hali yozishmalar yoʻq</div>
          <div class="muted-text">Istalgan raqamni yozib xabar yuboring yoki suhbat boshlang</div>
          <button class="btn-small-primary" id="btn-empty-new-chat" style="margin-top:8px">Raqamga xabar yozish</button>
        </div>
      `;
    } else {
      threadsHtml = `<div class="scroll-list">
        ${state.chatThreads
          .map((t) => {
            const online = state.registeredUsers.some((u) => u.phoneNumber === t.peerPhone && u.online);
            const initial = (t.peerName || '+').charAt(0).toUpperCase();
            return `
              <div class="list-card" data-open-chat="${esc(t.peerPhone)}">
                <div class="avatar-circle" style="background:var(--secondary-container);color:var(--on-secondary-container)">
                  ${esc(initial)}
                  ${online ? '<span class="avatar-online-dot"></span>' : ''}
                </div>
                <div class="card-meta">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                    <div class="card-title-row" style="min-width:0;flex:1">
                      <span class="card-title">${esc(t.peerName)}</span>
                      ${onlineBadgeHtml(online)}
                    </div>
                    <span style="font-size:12px;color:var(--on-surface-variant)">${formatTime(t.lastTimestamp, false)}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                    <span style="font-size:14px;color:var(--on-surface-variant);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.lastMessage)}</span>
                    ${
                      t.unreadCount > 0
                        ? `<span style="background:var(--primary);color:var(--on-primary);border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700">${t.unreadCount}</span>`
                        : ''
                    }
                  </div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>`;
    }

    return `
      <div class="page-center">
        <div class="page-column">${threadsHtml}</div>
        <button class="fab" id="btn-fab-new-chat" title="Yangi xabar">${ICONS.edit}</button>
      </div>
    `;
  }

  function bindMainEvents() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.onclick = () => {
        state.tab = btn.dataset.nav;
        render();
      };
    });

    const accountBtn = document.getElementById('btn-account');
    if (accountBtn) {
      accountBtn.onclick = () => {
        state.modal = { type: 'ACCOUNT' };
        renderModal();
      };
    }

    document.querySelectorAll('[data-prefix]').forEach((btn) => {
      btn.onclick = () => {
        state.dialedNumber = btn.dataset.prefix;
        render();
      };
    });

    document.querySelectorAll('[data-suggest]').forEach((btn) => {
      btn.onclick = () => {
        state.dialedNumber = btn.dataset.suggest;
        render();
      };
    });

    document.querySelectorAll('[data-dial-key]').forEach((btn) => {
      let longPressTimer = null;
      let triggeredLong = false;
      const key = btn.dataset.dialKey;

      btn.onmousedown = () => {
        triggeredLong = false;
        if (key === '0') {
          longPressTimer = setTimeout(() => {
            triggeredLong = true;
            if (state.dialedNumber.length < 18) {
              state.dialedNumber += '+';
              render();
            }
          }, 500);
        }
      };
      btn.onmouseup = () => clearTimeout(longPressTimer);
      btn.onmouseleave = () => clearTimeout(longPressTimer);
      btn.onclick = () => {
        if (triggeredLong) return;
        if (state.dialedNumber.length < 18) {
          state.dialedNumber += key;
          render();
        }
      };
    });

    const bsBtn = document.getElementById('btn-dial-backspace');
    if (bsBtn) {
      let clearTimer = null;
      let cleared = false;
      bsBtn.onmousedown = () => {
        cleared = false;
        clearTimer = setTimeout(() => {
          cleared = true;
          state.dialedNumber = '+';
          render();
        }, 550);
      };
      bsBtn.onmouseup = () => clearTimeout(clearTimer);
      bsBtn.onmouseleave = () => clearTimeout(clearTimer);
      bsBtn.onclick = () => {
        if (cleared) return;
        state.dialedNumber = state.dialedNumber.length > 1 ? state.dialedNumber.slice(0, -1) : '+';
        render();
      };
    }

    const dialSaveBtn = document.getElementById('btn-dial-save');
    if (dialSaveBtn) {
      dialSaveBtn.onclick = () => {
        state.modal = { type: 'SAVE_CONTACT', phone: normalizePhone(state.dialedNumber), name: '' };
        renderModal();
      };
    }

    const dialMsgBtn = document.getElementById('btn-dial-msg');
    if (dialMsgBtn) {
      dialMsgBtn.onclick = () => openChat(normalizePhone(state.dialedNumber));
    }

    const dialCallBtn = document.getElementById('btn-dial-call');
    if (dialCallBtn) {
      dialCallBtn.onclick = () => requestCallModePicker(state.dialedNumber);
    }

    document.querySelectorAll('[data-hsub]').forEach((btn) => {
      btn.onclick = () => {
        state.historySubTab = Number(btn.dataset.hsub);
        render();
      };
    });

    document.querySelectorAll('[data-call-target]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        requestCallModePicker(el.dataset.callTarget);
      };
    });

    document.querySelectorAll('[data-msg-target]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        openChat(el.dataset.msgTarget);
      };
    });

    document.querySelectorAll('[data-del-history]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        window.aloqa.deleteCallHistory(el.dataset.delHistory);
      };
    });

    document.querySelectorAll('[data-del-contact]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        window.aloqa.deleteContact(el.dataset.delContact);
      };
    });

    const fabContact = document.getElementById('btn-fab-add-contact');
    if (fabContact) {
      fabContact.onclick = () => {
        state.modal = { type: 'SAVE_CONTACT', phone: '+', name: '' };
        renderModal();
      };
    }

    document.querySelectorAll('[data-open-chat]').forEach((el) => {
      el.onclick = () => openChat(el.dataset.openChat);
    });

    const newChatBtn = document.getElementById('btn-fab-new-chat') || document.getElementById('btn-empty-new-chat');
    if (newChatBtn) {
      newChatBtn.onclick = () => {
        state.modal = { type: 'NEW_CHAT', country: COUNTRIES[0], digits: '', error: null };
        renderModal();
      };
    }

    const chatBack = document.getElementById('btn-chat-back');
    if (chatBack) {
      chatBack.onclick = () => {
        state.activeChatPeer = null;
        state.activeMessages = [];
        render();
      };
    }

    const chatAudio = document.getElementById('btn-chat-audio');
    if (chatAudio) chatAudio.onclick = () => startOutgoingCall(state.activeChatPeer, 'audio');

    const chatVideo = document.getElementById('btn-chat-video');
    if (chatVideo) chatVideo.onclick = () => startOutgoingCall(state.activeChatPeer, 'video');

    const chatInput = document.getElementById('chat-draft-input');
    const chatSend = document.getElementById('btn-chat-send');
    if (chatInput && chatSend) {
      chatInput.oninput = (e) => {
        state.chatDraft = e.target.value;
        chatSend.disabled = !state.chatDraft.trim();
      };
      chatInput.onkeydown = (e) => {
        if (e.key === 'Enter' && state.chatDraft.trim()) {
          sendActiveChatMessage();
        }
      };
      chatSend.onclick = sendActiveChatMessage;
    }
  }

  async function sendActiveChatMessage() {
    const text = state.chatDraft.trim();
    if (!text || !state.activeChatPeer) return;
    state.chatDraft = '';
    const peer = state.activeChatPeer;
    render();
    await window.aloqa.sendMessage(peer, text);
    const inp = document.getElementById('chat-draft-input');
    if (inp) inp.focus();
  }

  async function openChat(rawPhone) {
    const norm = normalizePhone(rawPhone);
    if (!isValidNumber(norm)) {
      showToast('Toʻgʻri telefon raqamini kiriting');
      return;
    }
    state.tab = 'MESSAGES';
    state.activeChatPeer = norm;
    state.activeMessages = await window.aloqa.openChat(norm);
    render();
  }

  function requestCallModePicker(rawTarget) {
    const norm = normalizePhone(rawTarget);
    if (!isValidNumber(norm)) {
      showToast('Toʻgʻri telefon raqamini kiriting');
      return;
    }
    state.modal = { type: 'CALL_MODE', targetPhone: norm };
    renderModal();
  }

  function renderModal() {
    const root = document.getElementById('modal-root');
    const m = state.modal;
    if (!m) {
      root.innerHTML = '';
      return;
    }

    let html = '';
    if (m.type === 'CALL_MODE') {
      html = `
        <div class="modal-card">
          <div class="card-h2">Qoʻngʻiroq turini tanlang</div>
          <div class="mono" style="color:var(--primary);font-weight:700">${esc(formatPhone(m.targetPhone))}</div>
          <button class="mode-option-card" id="btn-mode-audio">
            <div class="avatar-circle" style="background:rgba(22,163,74,0.16);color:#16a34a">${ICONS.call}</div>
            <div>
              <div style="font-size:16px;font-weight:700">Oddiy telefon</div>
              <div class="muted-text">Ovozli aloqa • Oddiy qoʻngʻiroq ovozi va diktafon rejimi</div>
            </div>
          </button>
          <button class="mode-option-card" id="btn-mode-video">
            <div class="avatar-circle" style="background:rgba(5,150,105,0.16);color:var(--primary)">${ICONS.videocam}</div>
            <div>
              <div style="font-size:16px;font-weight:700">Video telefon</div>
              <div class="muted-text">Real vaqtda bir-biringizni koʻrib gaplashish</div>
            </div>
          </button>
        </div>
      `;
    } else if (m.type === 'SAVE_CONTACT') {
      html = `
        <div class="modal-card">
          <div class="card-h2">Raqamni saqlash</div>
          <div class="input-group">
            <label class="input-label">Telefon raqami (+998...)</label>
            <div class="input-wrap"><input id="m-contact-phone" class="input-field mono" value="${esc(m.phone)}" /></div>
          </div>
          <div class="input-group">
            <label class="input-label">Ism</label>
            <div class="input-wrap"><input id="m-contact-name" class="input-field" value="${esc(m.name || '')}" /></div>
          </div>
          ${m.error ? `<div class="error-text">${esc(m.error)}</div>` : ''}
          <div class="modal-actions">
            <button class="btn-text" id="btn-m-cancel">Bekor qilish</button>
            <button class="btn-small-primary" id="btn-m-save">Saqlash</button>
          </div>
        </div>
      `;
    } else if (m.type === 'NEW_CHAT' || m.type === 'ADD_PARTICIPANT') {
      const isInvite = m.type === 'ADD_PARTICIPANT';
      const usedPhones = isInvite
        ? new Set([
            state.call.myPhone,
            ...state.call.participants
              .filter((p) => p.status === 'joined' || p.status === 'ringing')
              .map((p) => p.phoneNumber)
          ])
        : new Set();
      const quickList = isInvite
        ? state.registeredUsers.filter((u) => !usedPhones.has(u.phoneNumber))
        : state.registeredUsers.slice(0, 4);

      html = `
        <div class="modal-card">
          <div class="card-h2">${isInvite ? `Qoʻngʻiroqqa odam qoʻshish (${activeParticipantCount()}/${MAX_GROUP})` : 'Yangi xabar yozish'}</div>
          ${isInvite ? '<div class="muted-text">10 tagacha odamni bir vaqtda ulab gaplashing</div>' : ''}
          <div class="country-row">
            ${COUNTRIES.map(
              (c) => `<button class="country-chip ${c.code === m.country.code ? 'selected' : ''}" data-mc="${c.code}">
                <div class="country-chip-code">${c.flagEmoji} ${c.dialPrefix}</div>
              </button>`
            ).join('')}
          </div>
          <div class="input-group">
            <label class="input-label">${isInvite ? 'Raqamni yozing' : 'Raqamni kiriting'}</label>
            <div class="input-wrap">
              <span class="input-prefix-badge mono">${esc(m.country.dialPrefix)}</span>
              <input id="m-digits" class="input-field mono" placeholder="${esc(m.country.sampleHint)}" value="${esc(m.digits)}" />
            </div>
          </div>
          ${
            quickList.length > 0
              ? `<div style="display:flex;flex-direction:column;gap:6px;max-height:170px;overflow-y:auto">
                  <div class="section-label" style="padding:0">${isInvite ? 'Roʻyxatdagi foydalanuvchilar:' : 'Tez tanlash:'}</div>
                  ${quickList
                    .map(
                      (u) => `<button class="list-card" style="padding:10px 12px" data-m-pick="${esc(u.phoneNumber)}">
                        <div class="card-meta">
                          <div class="card-title-row">
                            <span class="card-title">${esc(u.displayName)}</span>
                            ${onlineBadgeHtml(u.online)}
                          </div>
                          <div class="mono" style="font-size:12px;color:var(--on-surface-variant)">${esc(formatPhone(u.phoneNumber))}</div>
                        </div>
                      </button>`
                    )
                    .join('')}
                </div>`
              : ''
          }
          ${m.error ? `<div class="error-text">${esc(m.error)}</div>` : ''}
          <div class="modal-actions">
            <button class="btn-text" id="btn-m-cancel">Bekor qilish</button>
            <button class="btn-small-primary" id="btn-m-go">${isInvite ? 'Qoʻshish' : 'Suhbat ochish'}</button>
          </div>
        </div>
      `;
    } else if (m.type === 'ACCOUNT') {
      html = `
        <div class="modal-card">
          <div class="card-h2">Sizning raqamingiz</div>
          <div class="mono" style="font-size:20px;font-weight:700;color:var(--primary)">${esc(formatPhone(state.session.phoneNumber))}</div>
          ${state.session.displayName ? `<div>Ism: ${esc(state.session.displayName)}</div>` : ''}
          <div class="muted-text">Boshqa raqamga kirish uchun hisobdan chiqishingiz mumkin.</div>
          <div class="modal-actions">
            <button class="btn-text" id="btn-m-cancel">Yopish</button>
            <button class="btn-text danger" id="btn-m-logout">Chiqish</button>
          </div>
        </div>
      `;
    }

    root.innerHTML = `<div class="modal-backdrop" id="modal-backdrop">${html}</div>`;

    document.getElementById('modal-backdrop').onclick = (e) => {
      if (e.target.id === 'modal-backdrop') {
        state.modal = null;
        renderModal();
      }
    };
    const cancelBtn = document.getElementById('btn-m-cancel');
    if (cancelBtn) cancelBtn.onclick = () => { state.modal = null; renderModal(); };

    if (m.type === 'CALL_MODE') {
      document.getElementById('btn-mode-audio').onclick = () => {
        const target = m.targetPhone;
        state.modal = null;
        renderModal();
        startOutgoingCall(target, 'audio');
      };
      document.getElementById('btn-mode-video').onclick = () => {
        const target = m.targetPhone;
        state.modal = null;
        renderModal();
        startOutgoingCall(target, 'video');
      };
    } else if (m.type === 'SAVE_CONTACT') {
      const pEl = document.getElementById('m-contact-phone');
      const nEl = document.getElementById('m-contact-name');
      pEl.oninput = (e) => { m.phone = e.target.value; m.error = null; };
      nEl.oninput = (e) => { m.name = e.target.value; };
      document.getElementById('btn-m-save').onclick = async () => {
        const norm = normalizePhone(m.phone);
        if (!isValidNumber(norm)) {
          m.error = 'Toʻgʻri telefon raqamini kiriting';
          renderModal();
          return;
        }
        await window.aloqa.saveContact(norm, m.name);
        state.modal = null;
        renderModal();
        showToast('Raqam saqlandi');
      };
    } else if (m.type === 'NEW_CHAT' || m.type === 'ADD_PARTICIPANT') {
      document.querySelectorAll('[data-mc]').forEach((b) => {
        b.onclick = () => {
          m.country = COUNTRIES.find((c) => c.code === b.dataset.mc) || COUNTRIES[0];
          renderModal();
        };
      });
      const dEl = document.getElementById('m-digits');
      dEl.oninput = (e) => {
        m.digits = e.target.value.replace(/\D/g, '').slice(0, 12);
        m.error = null;
        if (e.target.value !== m.digits) e.target.value = m.digits;
      };
      document.querySelectorAll('[data-m-pick]').forEach((b) => {
        b.onclick = () => {
          const picked = b.dataset.mPick;
          const isInvite = m.type === 'ADD_PARTICIPANT';
          state.modal = null;
          renderModal();
          if (isInvite) addParticipantToCall(picked);
          else openChat(picked);
        };
      });
      document.getElementById('btn-m-go').onclick = () => {
        const full = buildFullNumber(m.country, m.digits);
        if (!isValidNumber(full)) {
          m.error = 'Toʻgʻri raqam kiriting';
          renderModal();
          return;
        }
        const isInvite = m.type === 'ADD_PARTICIPANT';
        state.modal = null;
        renderModal();
        if (isInvite) addParticipantToCall(full);
        else openChat(full);
      };
    } else if (m.type === 'ACCOUNT') {
      document.getElementById('btn-m-logout').onclick = async () => {
        state.modal = null;
        renderModal();
        await window.aloqa.logout();
      };
    }
  }

  function renderCallOverlay() {
    const root = document.getElementById('call-overlay-root');
    const c = state.call;
    if (c.phase === 'IDLE') {
      root.innerHTML = '';
      return;
    }

    const isVideoActive = c.callType === 'video' && c.phase !== 'INCOMING';
    let remotes = c.participants.filter(
      (p) => p.phoneNumber !== c.myPhone && (p.status === 'joined' || p.status === 'ringing')
    );
    if (remotes.length === 0 && c.peerPhone) {
      remotes = [{
        phoneNumber: c.peerPhone,
        displayName: c.peerName || formatPhone(c.peerPhone),
        status: 'ringing',
        isConnectedMedia: false
      }];
    }
    const count = activeParticipantCount();
    const canAddMore = c.phase !== 'INCOMING' && c.phase !== 'ENDED' && count < MAX_GROUP;

    let stageHtml = '';
    if (isVideoActive) {
      if (remotes.length <= 1) {
        const single = remotes[0];
        const remoteStream = single ? window.AloqaWebRtc.remoteStreams.get(single.phoneNumber) : null;
        stageHtml = `
          <div class="video-stage">
            ${
              remoteStream
                ? `<video id="video-remote-main" class="video-remote-full" autoplay playsinline></video>`
                : `<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px">
                    <div class="pulse-avatar-wrap">
                      ${c.phase !== 'CONNECTED' ? '<div class="pulse-ring"></div>' : ''}
                      <div class="call-avatar-circle">${esc(((single && single.displayName) || c.peerName || '+').charAt(0).toUpperCase())}</div>
                    </div>
                    <div style="opacity:0.8">${c.phase === 'CONNECTED' ? 'Kamera tasviri kutilmoqda…' : 'Video ulanmoqda…'}</div>
                  </div>`
            }
            ${c.isCameraEnabled && window.AloqaWebRtc.localStream ? `<video id="video-local-pip" class="video-local-pip" autoplay muted playsinline></video>` : ''}
          </div>
        `;
      } else {
        stageHtml = `
          <div class="video-grid">
            ${
              c.isCameraEnabled && window.AloqaWebRtc.localStream
                ? `<div class="video-tile mirror">
                    <video id="video-self-tile" autoplay muted playsinline></video>
                    <div class="video-tile-label">Siz • Onlayn</div>
                  </div>`
                : ''
            }
            ${remotes
              .map((p, i) => {
                const stream = window.AloqaWebRtc.remoteStreams.get(p.phoneNumber);
                const statusTxt = stream ? 'Jonli video' : p.status === 'joined' ? 'Ulanmoqda…' : 'Chaqirilmoqda…';
                return `<div class="video-tile">
                  ${
                    stream
                      ? `<video data-grid-phone="${esc(p.phoneNumber)}" id="video-grid-${i}" autoplay playsinline></video>`
                      : `<div class="call-avatar-circle" style="width:64px;height:64px;font-size:24px">${esc((p.displayName || '+').charAt(0).toUpperCase())}</div>`
                  }
                  <div class="video-tile-label">${esc(p.displayName)} • ${statusTxt}</div>
                </div>`;
              })
              .join('')}
          </div>
        `;
      }
    }

    const topHtml = isVideoActive
      ? `<div class="call-video-header">
          <div>
            <div style="font-weight:700;font-size:16px">${remotes.length > 1 ? `Guruh video (${count}/${MAX_GROUP})` : esc(c.peerName || formatPhone(c.peerPhone))}</div>
            <div id="call-status-subtitle" class="mono" style="color:#6ee7b7;font-size:13px">${esc(callStatusSubtitle())}</div>
          </div>
          <div style="display:flex;gap:4px">
            ${canAddMore ? `<button class="icon-btn" id="btn-call-add-top" style="color:#6ee7b7" title="Odam qoʻshish">${ICONS.personAdd}</button>` : ''}
            <button class="icon-btn" id="btn-call-cam-switch" style="color:#fff" title="Kamerani almashtirish">${ICONS.cameraSwitch}</button>
          </div>
        </div>`
      : `<div style="width:100%;display:flex;flex-direction:column;align-items:center;gap:14px">
          <div class="call-top-bar">
            <div style="background:rgba(16,185,129,0.18);color:#6ee7b7;padding:6px 14px;border-radius:20px;font-size:13px;font-weight:700;display:flex;align-items:center;gap:6px">
              ${c.callType === 'video' ? ICONS.videocam : ICONS.call}
              <span>${c.callType === 'video' ? 'Video telefon' : remotes.length > 1 ? `Guruh (${count}/10)` : 'Oddiy telefon'}</span>
            </div>
            ${canAddMore ? `<button id="btn-call-add-top" style="background:rgba(16,185,129,0.28);color:#fff;padding:8px 14px;border-radius:20px;font-size:13px;font-weight:700;display:flex;align-items:center;gap:6px">${ICONS.add} <span>Odam qoʻshish</span></button>` : ''}
          </div>
          ${
            remotes.length <= 1 || c.phase === 'INCOMING'
              ? `<div class="call-center-stage" style="margin-top:16px">
                  <div class="pulse-avatar-wrap">
                    ${['INCOMING', 'RINGING', 'DIALING'].includes(c.phase) ? '<div class="pulse-ring"></div>' : ''}
                    <div class="call-avatar-circle">${esc((c.peerName || '+').charAt(0).toUpperCase())}</div>
                  </div>
                  <div style="font-size:26px;font-weight:700">${esc(c.peerName || formatPhone(c.peerPhone))}</div>
                  <div class="mono" style="opacity:0.75;font-size:15px">${esc(formatPhone(c.peerPhone))}</div>
                </div>`
              : `<div class="call-center-stage" style="margin-top:8px">
                  <div style="font-size:20px;font-weight:700">Guruh suhbati (${count}/10)</div>
                  <div class="group-row">
                    ${remotes
                      .map(
                        (p) => `<div class="group-chip">
                          <div class="call-avatar-circle" style="width:52px;height:52px;font-size:20px;background:${p.status === 'joined' ? '#059669' : 'rgba(245,158,11,0.65)'}">${esc((p.displayName || '+').charAt(0).toUpperCase())}</div>
                          <div style="font-size:13px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.displayName)}</div>
                          <div style="font-size:11px;color:${p.isConnectedMedia ? '#6ee7b7' : '#f59e0b'}">${p.isConnectedMedia ? 'Gaplashmoqda' : p.status === 'joined' ? 'Ulanmoqda…' : 'Chaqirilmoqda…'}</div>
                        </div>`
                      )
                      .join('')}
                  </div>
                </div>`
          }
          <div id="call-status-subtitle" class="mono" style="font-size:15px;color:${c.phase === 'CONNECTED' ? '#34d399' : 'rgba(255,255,255,0.85)'}">${esc(callStatusSubtitle())}</div>
        </div>`;

    const controlsHtml =
      c.phase === 'INCOMING'
        ? `<div style="width:100%;max-width:460px;display:flex;justify-content:space-evenly;padding-bottom:28px">
            <div class="call-action-col">
              <button class="call-circle-btn" id="btn-call-decline" style="width:74px;height:74px;background:var(--call-end)">${ICONS.callEnd}</button>
              <span class="call-action-label">Toʻxtatish</span>
            </div>
            <div class="call-action-col">
              <button class="call-circle-btn" id="btn-call-answer" style="width:74px;height:74px;background:var(--call-accept)">${c.callType === 'video' ? ICONS.videocam : ICONS.call}</button>
              <span class="call-action-label">Koʻtarish</span>
            </div>
          </div>`
        : `<div class="call-controls-card">
            <div class="call-controls-row">
              <div class="call-action-col">
                <button class="call-circle-btn" id="btn-call-mute" style="width:54px;height:54px;background:${c.isMuted ? '#ffffff' : 'rgba(255,255,255,0.16)'};color:${c.isMuted ? '#000000' : '#ffffff'}">
                  ${c.isMuted ? ICONS.micOff : ICONS.mic}
                </button>
                <span class="call-action-label">${c.isMuted ? 'Oʻchiq' : 'Mikrofon'}</span>
              </div>
              ${
                c.callType === 'video'
                  ? `<div class="call-action-col">
                      <button class="call-circle-btn" id="btn-call-cam" style="width:54px;height:54px;background:${!c.isCameraEnabled ? '#ffffff' : 'rgba(255,255,255,0.16)'};color:${!c.isCameraEnabled ? '#000000' : '#ffffff'}">
                        ${c.isCameraEnabled ? ICONS.videocam : ICONS.videocamOff}
                      </button>
                      <span class="call-action-label">Kamera</span>
                    </div>`
                  : ''
              }
              <div class="call-action-col">
                <button class="call-circle-btn" id="btn-call-speaker" style="width:54px;height:54px;background:${c.isSpeakerOn ? '#10b981' : 'rgba(255,255,255,0.16)'}">
                  ${c.isSpeakerOn ? ICONS.speaker : ICONS.phoneInTalk}
                </button>
                <span class="call-action-label">${c.isSpeakerOn ? 'Diktafon (katta)' : 'Diktafon'}</span>
              </div>
              ${
                canAddMore
                  ? `<div class="call-action-col">
                      <button class="call-circle-btn" id="btn-call-add" style="width:54px;height:54px;background:#0284c7">${ICONS.add}</button>
                      <span class="call-action-label">Qoʻshish (+)</span>
                    </div>`
                  : ''
              }
            </div>
            <div class="call-action-col">
              <button class="call-circle-btn" id="btn-call-end" style="width:68px;height:68px;background:var(--call-end)">${ICONS.callEnd}</button>
              <span class="call-action-label">Tugatish</span>
            </div>
          </div>`;

    root.innerHTML = `
      <div class="call-overlay">
        ${stageHtml}
        <div class="call-foreground">
          ${topHtml}
          ${controlsHtml}
        </div>
      </div>
    `;

    // Bind video streams
    const pip = document.getElementById('video-local-pip') || document.getElementById('video-self-tile');
    if (pip && window.AloqaWebRtc.localStream) {
      pip.srcObject = window.AloqaWebRtc.localStream;
    }
    const mainRemote = document.getElementById('video-remote-main');
    if (mainRemote && remotes[0]) {
      const s = window.AloqaWebRtc.remoteStreams.get(remotes[0].phoneNumber);
      if (s) mainRemote.srcObject = s;
    }
    document.querySelectorAll('[data-grid-phone]').forEach((v) => {
      const s = window.AloqaWebRtc.remoteStreams.get(v.dataset.gridPhone);
      if (s) v.srcObject = s;
    });

    // Bind call buttons
    const decline = document.getElementById('btn-call-decline');
    if (decline) decline.onclick = declineIncomingCall;
    const answer = document.getElementById('btn-call-answer');
    if (answer) answer.onclick = answerIncomingCall;
    const endBtn = document.getElementById('btn-call-end');
    if (endBtn) endBtn.onclick = () => endCurrentCall();

    const muteBtn = document.getElementById('btn-call-mute');
    if (muteBtn) {
      muteBtn.onclick = () => {
        state.call.isMuted = !state.call.isMuted;
        window.AloqaWebRtc.setMuted(state.call.isMuted);
        renderCallOverlay();
      };
    }

    const camBtn = document.getElementById('btn-call-cam');
    if (camBtn) {
      camBtn.onclick = () => {
        state.call.isCameraEnabled = !state.call.isCameraEnabled;
        window.AloqaWebRtc.setCameraEnabled(state.call.isCameraEnabled);
        renderCallOverlay();
      };
    }

    const camSwitch = document.getElementById('btn-call-cam-switch');
    if (camSwitch) {
      camSwitch.onclick = () => window.AloqaWebRtc.switchCamera();
    }

    const spkBtn = document.getElementById('btn-call-speaker');
    if (spkBtn) {
      spkBtn.onclick = () => {
        state.call.isSpeakerOn = !state.call.isSpeakerOn;
        window.AloqaWebRtc.setSpeakerphoneEnabled(state.call.isSpeakerOn);
        renderCallOverlay();
      };
    }

    const openInvite = () => {
      state.modal = { type: 'ADD_PARTICIPANT', country: COUNTRIES[0], digits: '', error: null };
      renderModal();
    };
    const addTop = document.getElementById('btn-call-add-top');
    if (addTop) addTop.onclick = openInvite;
    const addBottom = document.getElementById('btn-call-add');
    if (addBottom) addBottom.onclick = openInvite;
  }

  // Physical Keyboard support in Dialer
  window.addEventListener('keydown', (e) => {
    if (
      state.session.isLoggedIn &&
      state.call.phase === 'IDLE' &&
      state.tab === 'DIALER' &&
      !state.modal
    ) {
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (/^[0-9+*#]$/.test(e.key)) {
        if (state.dialedNumber.length < 18) {
          state.dialedNumber += e.key;
          render();
        }
      } else if (e.key === 'Backspace') {
        state.dialedNumber = state.dialedNumber.length > 1 ? state.dialedNumber.slice(0, -1) : '+';
        render();
      } else if (e.key === 'Enter') {
        requestCallModePicker(state.dialedNumber);
      }
    }
  });

  // WebRTC stream changes re-render call overlay
  window.AloqaWebRtc.onMediaUpdated = () => {
    if (state.call.phase !== 'IDLE') {
      renderCallOverlay();
    }
  };

  // Bootstrap IPC listeners & initial snapshot
  async function init() {
    const snap = await window.aloqa.getInitialSnapshot();
    state.session = snap.session || state.session;
    state.savedContacts = snap.savedContacts || [];
    state.callHistory = snap.callHistory || [];
    state.chatThreads = snap.chatThreads || [];
    state.isOnline = snap.isOnline !== undefined ? snap.isOnline : true;
    state.registeredUsers = snap.registeredUsers || [];
    render();

    window.aloqa.onNetworkStatus((online) => {
      state.isOnline = online;
      if (!state.modal && !(state.tab === 'MESSAGES' && state.activeChatPeer)) {
        render();
      } else {
        const dot = document.querySelector('.top-bar-sub .status-dot');
        if (dot) dot.className = `status-dot ${online ? 'online' : 'offline'}`;
      }
    });

    window.aloqa.onRegisteredUsers((users) => {
      state.registeredUsers = users || [];
      if (!(state.tab === 'MESSAGES' && state.activeChatPeer && document.activeElement?.id === 'chat-draft-input')) {
        render();
      }
    });

    window.aloqa.onLocalSnapshot((s) => {
      state.session = s.session || state.session;
      state.savedContacts = s.savedContacts || [];
      state.callHistory = s.callHistory || [];
      state.chatThreads = s.chatThreads || [];
      if (!(state.tab === 'MESSAGES' && state.activeChatPeer && document.activeElement?.id === 'chat-draft-input')) {
        render();
      }
    });

    window.aloqa.onMessagesUpdated(({ peerPhone, messages }) => {
      if (state.activeChatPeer === peerPhone) {
        const savedDraft = state.chatDraft;
        const hadFocus = document.activeElement?.id === 'chat-draft-input';
        state.activeMessages = messages || [];
        render();
        if (hadFocus) {
          const inp = document.getElementById('chat-draft-input');
          if (inp) {
            inp.value = savedDraft;
            inp.focus();
            inp.setSelectionRange(savedDraft.length, savedDraft.length);
          }
        }
      }
    });

    window.aloqa.onIncomingCall((payload) => onIncomingCallPayload(payload));
    window.aloqa.onRoomSnapshot(({ callId, snapshot }) => onRoomSnapshot(callId, snapshot));
    window.aloqa.onPairSignal(({ callId, pairKey, signal }) => onPairSignal(callId, pairKey, signal));
    window.aloqa.onPairIce(({ callId, pairKey, candidate }) => onPairIce(callId, pairKey, candidate));
  }

  init();
})();
