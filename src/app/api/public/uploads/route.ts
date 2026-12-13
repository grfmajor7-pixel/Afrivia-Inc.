import { NextRequest } from 'next/server'
import { open, clientIp } from '@/lib/api'
import { HttpError } from '@/lib/rbac'
import { rateLimit } from '@/lib/rate-limit'
import { storePrivateUpload, signUpload, MAX_UPLOAD_BYTES } from '@/lib/uploads'

// Public applicant upload. Files go to PRIVATE storage under a random key; the caller gets an
// HMAC-signed token (not a URL) that can be attached to a submission within 2 hours.
export const POST = open(async (req: NextRequest) => {
  if (!rateLimit(`upload:${clientIp(req)}`, 15, 60 * 60_000).ok) throw new HttpError(429, 'Too many uploads. Please try again later.')
  const len = Number(req.headers.get('content-length') ?? 0)
  if (len > MAX_UPLOAD_BYTES + 100_000) throw new HttpError(413, 'File too large (max 5 MB)')

  const form = await req.formData()
  const file = form.get('file')
  if (!(file instanceof File)) throw new HttpError(400, 'No file provided')

  const stored = await storePrivateUpload(file, 'applicant-uploads')
  return { token: signUpload(stored), name: stored.name, size: stored.size, type: stored.mime }
})
