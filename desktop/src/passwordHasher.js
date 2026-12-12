const crypto = require('crypto');

const ITERATIONS = 12000;
const KEY_BYTES = 32; // 256-bit

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(String(password), salt, ITERATIONS, KEY_BYTES, 'sha256');
  return `${salt.toString('base64')}:${hash.toString('base64')}`;
}

function verifyPassword(password, storedValue) {
  if (!storedValue || typeof storedValue !== 'string') return false;
  const parts = storedValue.split(':');
  if (parts.length !== 2) return false;
  try {
    const salt = Buffer.from(parts[0], 'base64');
    const expectedHash = Buffer.from(parts[1], 'base64');
    const actualHash = crypto.pbkdf2Sync(String(password), salt, ITERATIONS, KEY_BYTES, 'sha256');
    if (expectedHash.length !== actualHash.length) return false;
    return crypto.timingSafeEqual(expectedHash, actualHash);
  } catch {
    return false;
  }
}

module.exports = {
  hashPassword,
  verifyPassword
};
