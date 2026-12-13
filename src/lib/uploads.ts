import crypto from 'crypto'
import { HttpError } from '@/lib/http-error'
import { putPrivate } from '@/lib/s3'

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
const ALLOWED: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  'image/jpeg': { ext: 'jpg', magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png': { ext: 'png', magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  'image/webp': { ext: 'webp', magic: (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' },
  'application/pdf': { ext: 'pdf', magic: (b) => b.subarray(0, 5).toString() === '%PDF-' },
}

export function sanitizeFileName(name: string) {
  return name.replace(/[^\w.\- ]+/g, '_').slice(0, 120) || 'file'
}

/** Verifies size, declared type and actual file signature. Never trusts the filename. */
export function validateUpload(buf: Buffer, declaredType: string) {
  if (buf.length === 0) throw new HttpError(400, 'Empty file')
  if (buf.length > MAX_UPLOAD_BYTES) throw new HttpError(413, `File too large (max ${MAX_UPLOAD_BYTES / 1024 / 1024} MB)`)
  const rule = ALLOWED[declaredType]
  if (!rule) throw new HttpError(415, 'Unsupported file type. Allowed: JPG, PNG, WEBP, PDF')
  if (!rule.magic(buf)) throw new HttpError(415, 'File content does not match its declared type')
  return rule.ext
}

/**
 * Malware-scan hook. NOT IMPLEMENTED: wire a scanner (e.g. ClamAV daemon or a
 * cloud scanning API) here. Until then uploads are type/size/signature checked only.
 */
export async function scanUpload(_buf: Buffer): Promise<void> {
  return
}

// ---- Upload tokens -------------------------------------------------------
// Public applicants upload first, then reference the file in their submission via an
// HMAC-signed token. This stops anyone from attaching an arbitrary storage key.
function secret() {
  const s = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET
  if (!s || s.length < 32) throw new Error('NEXTAUTH_SECRET must be set (>= 32 chars)')
  return s
}

export type StoredUpload = { key: string; name: string; mime: string; size: number }

export function signUpload(u: StoredUpload) {
  const payload = Buffer.from(JSON.stringify({ ...u, exp: Date.now() + 2 * 60 * 60 * 1000 })).toString('base64url')
  const sig = crypto.createHmac('sha256', secret()).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifyUpload(token: string): StoredUpload {
  const [payload, sig] = String(token).split('.')
  if (!payload || !sig) throw new HttpError(400, 'Invalid upload reference')
  const expected = crypto.createHmac('sha256', secret()).update(payload).digest('base64url')
  const a = Buffer.from(sig), b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new HttpError(400, 'Invalid upload reference')
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
  if (data.exp < Date.now()) throw new HttpError(400, 'Upload expired, please upload the file again')
  return { key: data.key, name: data.name, mime: data.mime, size: data.size }
}

export async function storePrivateUpload(file: File, folder: string): Promise<StoredUpload> {
  const buf = Buffer.from(await file.arrayBuffer())
  const ext = validateUpload(buf, file.type)
  await scanUpload(buf)
  const key = `${folder}/${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`
  await putPrivate(key, buf, file.type)
  return { key, name: sanitizeFileName(file.name), mime: file.type, size: buf.length }
}
