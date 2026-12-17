import { pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';

const V3_MARKER = 0x01;
const V2_MARKER = 0x00;
const HMAC_SHA1 = 0;
const HMAC_SHA256 = 1;
const HMAC_SHA512 = 2;

function digestFor(prf: number): 'sha1' | 'sha256' | 'sha512' | undefined {
  if (prf === HMAC_SHA1) return 'sha1';
  if (prf === HMAC_SHA256) return 'sha256';
  if (prf === HMAC_SHA512) return 'sha512';
  return undefined;
}

export function verifyAspNetIdentityPassword(password: string, encodedHash: string | null): boolean {
  if (!encodedHash) return false;
  try {
    const payload = Buffer.from(encodedHash, 'base64');
    if (payload.length < 1) return false;

    if (payload[0] === V2_MARKER) {
      if (payload.length !== 49) return false;
      const salt = payload.subarray(1, 17);
      const expected = payload.subarray(17);
      const actual = pbkdf2Sync(password, salt, 1000, expected.length, 'sha1');
      return timingSafeEqual(actual, expected);
    }

    if (payload[0] !== V3_MARKER || payload.length < 14) return false;
    const prf = payload.readUInt32BE(1);
    const iterations = payload.readUInt32BE(5);
    const saltLength = payload.readUInt32BE(9);
    if (iterations < 1 || saltLength < 16 || 13 + saltLength >= payload.length) return false;
    const digest = digestFor(prf);
    if (!digest) return false;
    const salt = payload.subarray(13, 13 + saltLength);
    const expected = payload.subarray(13 + saltLength);
    const actual = pbkdf2Sync(password, salt, iterations, expected.length, digest);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function hashAspNetIdentityPassword(password: string): string {
  const salt = randomBytes(16);
  const iterations = 100_000;
  const subkey = pbkdf2Sync(password, salt, iterations, 32, 'sha256');
  const payload = Buffer.alloc(13 + salt.length + subkey.length);
  payload[0] = V3_MARKER;
  payload.writeUInt32BE(HMAC_SHA256, 1);
  payload.writeUInt32BE(iterations, 5);
  payload.writeUInt32BE(salt.length, 9);
  salt.copy(payload, 13);
  subkey.copy(payload, 13 + salt.length);
  return payload.toString('base64');
}
