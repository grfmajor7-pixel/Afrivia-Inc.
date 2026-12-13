import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'
import { SUPER_ADMIN_ROLE } from '@/lib/permissions'

export const GET = guarded<{ id: string }>('finance.payments.verify', async () => ({
  officers: await prisma.user.findMany({
    where: { isActive: true, roles: { some: { role: { isActive: true, OR: [{ name: SUPER_ADMIN_ROLE }, { permissions: { some: { permission: { identifier: 'finance.payments.verify' } } } }] } } } },
    select: { id: true, firstName: true, lastName: true, email: true },
  }),
}))

export const PATCH = guarded<{ id: string }>('finance.payments.verify', async (req, { actor, params }) => {
  const { userId } = await parseJson(req, z.object({ userId: z.string().nullable() }))
  const pay = await prisma.paymentSubmission.findUnique({ where: { id: params.id }, select: { id: true, assignedTo: true, submission: { select: { programId: true, referenceNumber: true } } } })
  if (!pay || !actor.canAccessProgram(pay.submission.programId)) throw new HttpError(404, 'Payment not found')
  await prisma.$transaction(async (tx) => {
    await tx.paymentSubmission.update({ where: { id: pay.id }, data: { assignedTo: userId } })
    if (userId) await tx.notification.create({ data: { userId, type: 'assignment', title: 'Payment assigned to you', message: `Payment for ${pay.submission.referenceNumber} was assigned to you for verification.`, link: '/admin/finance' } })
    await audit({ userId: actor.id, action: 'finance.payment.assigned', entityType: 'PaymentSubmission', entityId: pay.id, changes: { from: pay.assignedTo, to: userId }, req }, tx)
  })
  return { ok: true }
})
