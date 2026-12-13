import { NextRequest } from 'next/server'
import crypto from 'crypto'
import { z } from 'zod'
import { open, parseJson, clientIp } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { rateLimit } from '@/lib/rate-limit'
import { sendEmail, isEmailConfigured, escapeHtml } from '@/lib/email'
import { audit } from '@/lib/audit'

// Always answers the same way so it cannot be used to discover which emails are registered.
export const POST = open(async (req: NextRequest) => {
  const ip = clientIp(req)
  const generic = { ok: true, message: 'If an account exists for that email, a reset link has been sent. If email is not set up for this system, ask a Super Administrator for a reset link.' }
  if (!rateLimit(`forgot:${ip}`, 5, 60 * 60_000).ok) return generic
  const { email } = await parseJson(req, z.object({ email: z.string().trim().toLowerCase().email().max(254) }), 2_000)
  if (!rateLimit(`forgot:acct:${email}`, 3, 60 * 60_000).ok) return generic
  const user = await prisma.user.findUnique({ where: { email } })
  if (user?.isActive) {
    const token = crypto.randomBytes(32).toString('hex')
    await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: crypto.createHash('sha256').update(token).digest('hex'), expiresAt: new Date(Date.now() + 60 * 60_000) } })
    await audit({ userId: user.id, action: 'auth.reset_requested', entityType: 'User', entityId: user.id, req })
    if (isEmailConfigured()) {
      const link = `${(process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')}/admin/reset?token=${token}`
      await sendEmail({ to: user.email, subject: 'Reset your AFRIVIA admin password', html: `<p>Use this link within one hour to choose a new password:</p><p><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></p><p>If you did not ask for this, ignore this email.</p>` })
    }
  }
  return generic
})
