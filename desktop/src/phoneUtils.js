const COUNTRIES = [
  { code: 'UZB', titleUz: 'Oʻzbekiston', dialPrefix: '+998', flagEmoji: '🇺🇿', sampleHint: '1234567' },
  { code: 'USA', titleUz: 'AQSH', dialPrefix: '+1', flagEmoji: '🇺🇸', sampleHint: '5551234567' },
  { code: 'RUS', titleUz: 'Rossiya', dialPrefix: '+7', flagEmoji: '🇷🇺', sampleHint: '9001234567' }
];

const MAX_GROUP_PARTICIPANTS = 10;

function countryFromPhone(phone) {
  if (!phone) return COUNTRIES[0];
  if (phone.startsWith('+998')) return COUNTRIES[0];
  if (phone.startsWith('+1')) return COUNTRIES[1];
  if (phone.startsWith('+7')) return COUNTRIES[2];
  return COUNTRIES[0];
}

function normalizePhone(raw) {
  if (!raw) return '';
  const cleaned = String(raw).trim().replace(/[^+0-9]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) {
    return '+' + cleaned.slice(1).replace(/\+/g, '');
  }
  return '+' + cleaned;
}

function buildFullNumber(country, localDigits) {
  const digitsOnly = String(localDigits || '').replace(/\D/g, '');
  return digitsOnly ? `${country.dialPrefix}${digitsOnly}` : '';
}

function isValidNumber(normalizedPhone) {
  if (!normalizedPhone || !normalizedPhone.startsWith('+')) return false;
  const digits = normalizedPhone.slice(1);
  return digits.length >= 6 && digits.length <= 15 && /^\d+$/.test(digits);
}

function formatForDisplay(phone) {
  const norm = normalizePhone(phone);
  if (norm.startsWith('+998') && norm.length > 4) {
    return `+998 ${norm.slice(4)}`;
  }
  if (norm.startsWith('+1') && norm.length > 2) {
    return `+1 ${norm.slice(2)}`;
  }
  if (norm.startsWith('+7') && norm.length > 2) {
    return `+7 ${norm.slice(2)}`;
  }
  return norm;
}

function chatPairKey(phoneA, phoneB) {
  const a = normalizePhone(phoneA);
  const b = normalizePhone(phoneB);
  return a <= b ? `${a}_${b}` : `${b}_${a}`;
}

module.exports = {
  COUNTRIES,
  MAX_GROUP_PARTICIPANTS,
  countryFromPhone,
  normalizePhone,
  buildFullNumber,
  isValidNumber,
  formatForDisplay,
  chatPairKey
};
