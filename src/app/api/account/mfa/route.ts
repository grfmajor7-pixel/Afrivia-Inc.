import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { rateLimit } from '@/lib/rate-limit'
import { audit } from '@/lib/audit'
import { newSecret, otpauthUri, verifyTotp, encryptSecret, decryptSecret } from '@/lib/mfa'

export const GET = guarded([], async (_req, { actor }) => ({ enabled: (await prisma.user.findUniqueOrThrow({ where: { id: actor.id }, select: { mfaEnabled: true } })).mfaEnabled }))

export const POST = guarded([], async (req, { actor }) => {
  const b = await parseJson(req, z.object({ action: z.enum(['start', 'enable', 'disable']), code: z.string().max(10).optional(), password: z.string().max(200).optional() }), 2_000)
  if (!rateLimit(`mfa:${actor.id}`, 10, 15 * 60_000).ok) throw new HttpError(429, 'Too many attempts')
  const u = await prisma.user.findUniqueOrThrow({ where: { id: actor.id } })
  if (b.action === 'start') {
    if (u.mfaEnabled) throw new HttpError(409, 'Multi-factor authentication is already enabled')
    const secret = newSecret()
    await prisma.user.update({ where: { id: u.id }, data: { mfaSecret: encryptSecret(secret) } }) // pending until a valid code confirms it
    return { secret, otpauth: otpauthUri(u.email, secret) }
  }
  if (b.action === 'enable') {
    if (!u.mfaSecret || !verifyTotp(decryptSecret(u.mfaSecret), (b.code ?? '').replace(/\s/g, ''))) throw new HttpError(422, 'That code is not correct. Check your authenticator app and try again.')
    await prisma.user.update({ where: { id: u.id }, data: { mfaEnabled: true } })
    await audit({ userId: u.id, action: 'auth.mfa_enabled', entityType: 'User', entityId: u.id, req })
    return { ok: true }
  }
  if (!u.mfaEnabled || !u.mfaSecret) throw new HttpError(409, 'Multi-factor authentication is not enabled')
  if (!b.password || !(await bcrypt.compare(b.password, u.passwordHash)) || !verifyTotp(decryptSecret(u.mfaSecret), (b.code ?? '').replace(/\s/g, ''))) throw new HttpError(403, 'Password or code is incorrect')
  await prisma.user.update({ where: { id: u.id }, data: { mfaEnabled: false, mfaSecret: null } })
  await audit({ userId: u.id, action: 'auth.mfa_disabled', entityType: 'User', entityId: u.id, req })
  return { ok: true }
})
