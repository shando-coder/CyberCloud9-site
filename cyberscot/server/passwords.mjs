import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
// OWASP scrypt option: N=2^14,r=8,p=5 (~16 MiB). Benchmark in Workers before release.
const options = { N: 16384, r: 8, p: 5, maxmem: 32 * 1024 * 1024 };
export function validPassword(value) {
  return typeof value === 'string' && [...value].length >= 15 && [...value].length <= 128;
}
export function hashPassword(password) {
  if (!validPassword(password)) throw new Error('PASSWORD_POLICY');
  const salt = randomBytes(16).toString('hex');
  return `scrypt-v1$${salt}$${scryptSync(password, salt, 32, options).toString('hex')}`;
}
export function verifyPassword(password, encoded) {
  if (typeof password !== 'string' || [...password].length > 128) return false;
  const match = /^scrypt-v1\$([a-f0-9]{32})\$([a-f0-9]{64})$/.exec(encoded || '');
  const salt = match?.[1] || '0'.repeat(32);
  const actual = scryptSync(password, salt, 32, options);
  return timingSafeEqual(actual, Buffer.from(match?.[2] || '0'.repeat(64), 'hex')) && !!match;
}
