import crypto from 'crypto'
import { guarded } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

// For setups without an email provider: an authorised admin generates a one-time link and hands it over securely.
export const POST = guarded<{ id: string }>('users.edit', async (req, { actor, params }) => {
  const u = await prisma.user.findUnique({ where: { id: params.id }, select: { id: true, isActive: true, roles: { select: { role: { select: { name: true } } } } } })
  if (!u || !u.isActive) throw new HttpError(404, 'User not found')
  if (!actor.isSuperAdmin && u.roles.some((r) => r.role.name === 'Super Administrator')) throw new HttpError(403, 'Only a Super Administrator can reset a Super Administrator')
  const token = crypto.randomBytes(32).toString('hex')
  await prisma.passwordResetToken.create({ data: { userId: u.id, tokenHash: crypto.createHash('sha256').update(token).digest('hex'), expiresAt: new Date(Date.now() + 60 * 60_000) } })
  await audit({ userId: actor.id, action: 'auth.reset_link_generated', entityType: 'User', entityId: u.id, req })
  return { link: `${(process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')}/admin/reset?token=${token}`, expiresInMinutes: 60 }
})
