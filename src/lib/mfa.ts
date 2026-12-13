import crypto from 'crypto'

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
export const b32encode = (buf: Buffer) => { let bits = '', out = ''; for (const b of buf) bits += b.toString(2).padStart(8, '0'); for (let i = 0; i < bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]; return out }
export const b32decode = (s: string) => { let bits = ''; for (const c of s.replace(/=+$/, '').toUpperCase()) { const v = B32.indexOf(c); if (v < 0) throw new Error('bad base32'); bits += v.toString(2).padStart(5, '0') } const out: number[] = []; for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2)); return Buffer.from(out) }

export const newSecret = () => b32encode(crypto.randomBytes(20))
/** RFC 6238 TOTP (SHA-1, 6 digits, 30 s). */
export function totp(secret: string, atMs = Date.now()) {
  const counter = Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(Math.floor(atMs / 30_000)))
  const h = crypto.createHmac('sha1', b32decode(secret)).update(counter).digest(); const o = h[h.length - 1] & 0xf
  return String((((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1_000_000).padStart(6, '0')
}
/** Accepts the current code and one step either side (clock drift). */
export function verifyTotp(secret: string, code: string, atMs = Date.now()) {
  if (!/^\d{6}$/.test(code)) return false
  return [-1, 0, 1].some((d) => { const a = Buffer.from(totp(secret, atMs + d * 30_000)), b = Buffer.from(code); return crypto.timingSafeEqual(a, b) })
}
export const otpauthUri = (email: string, secret: string) => `otpauth://totp/AFRIVIA:${encodeURIComponent(email)}?secret=${secret}&issuer=AFRIVIA&algorithm=SHA1&digits=6&period=30`

const key = () => { const s = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET; if (!s || s.length < 32) throw new Error('NEXTAUTH_SECRET must be set (>= 32 chars)'); return crypto.createHash('sha256').update(s + ':mfa').digest() }
export function encryptSecret(plain: string) { const iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', key(), iv); const enc = Buffer.concat([c.update(plain, 'utf8'), c.final()]); return [iv, c.getAuthTag(), enc].map((b) => b.toString('base64')).join('.') }
export function decryptSecret(blob: string) { const [iv, tag, enc] = blob.split('.').map((x) => Buffer.from(x, 'base64')); const d = crypto.createDecipheriv('aes-256-gcm', key(), iv); d.setAuthTag(tag); return Buffer.concat([d.update(enc), d.final()]).toString('utf8') }
