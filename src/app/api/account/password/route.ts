import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { rateLimit } from '@/lib/rate-limit'
import { audit } from '@/lib/audit'

export const POST = guarded([], async (req, { actor }) => {
  const { current, next } = await parseJson(req, z.object({ current: z.string().max(200), next: z.string().min(12, 'Use at least 12 characters').max(200) }), 2_000)
  if (!rateLimit(`pw:${actor.id}`, 5, 15 * 60_000).ok) throw new HttpError(429, 'Too many attempts')
  const u = await prisma.user.findUniqueOrThrow({ where: { id: actor.id } })
  if (!(await bcrypt.compare(current, u.passwordHash))) throw new HttpError(403, 'Current password is incorrect')
  await prisma.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(next, 12), passwordChangedAt: new Date() } })
  await audit({ userId: actor.id, action: 'auth.password_changed', entityType: 'User', entityId: u.id, req })
  return { ok: true, message: 'Password changed. You will be asked to sign in again on other devices.' }
})
