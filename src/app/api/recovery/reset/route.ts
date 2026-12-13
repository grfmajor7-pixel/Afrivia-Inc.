import { NextRequest } from 'next/server'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { open, parseJson, clientIp } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/http-error'
import { rateLimit } from '@/lib/rate-limit'
import { audit } from '@/lib/audit'

export const POST = open(async (req: NextRequest) => {
  if (!rateLimit(`reset:${clientIp(req)}`, 10, 60 * 60_000).ok) throw new HttpError(429, 'Too many attempts. Try again later.')
  const { token, password } = await parseJson(req, z.object({ token: z.string().length(64), password: z.string().min(12, 'Use at least 12 characters').max(200) }), 2_000)
  const hash = crypto.createHash('sha256').update(token).digest('hex')
  const rec = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hash } })
  if (!rec || rec.usedAt || rec.expiresAt < new Date()) throw new HttpError(400, 'This reset link is invalid or has expired.')
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: rec.userId }, data: { passwordHash: await bcrypt.hash(password, 12), passwordChangedAt: new Date() } })
    await tx.passwordResetToken.updateMany({ where: { userId: rec.userId, usedAt: null }, data: { usedAt: new Date() } })
    await audit({ userId: rec.userId, action: 'auth.password_reset', entityType: 'User', entityId: rec.userId, req }, tx)
  })
  return { ok: true }
})
