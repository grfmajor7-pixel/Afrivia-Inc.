import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { audit } from '@/lib/audit'
import { methodSchema } from '../route'

export const PATCH = guarded<{ id: string }>('finance.methods.manage', async (req, { actor, params }) => {
  const d = await parseJson(req, methodSchema.partial())
  const paymentMethod = await prisma.paymentMethod.update({ where: { id: params.id }, data: d })
  // Account details are audited because changing them redirects applicants' money.
  await audit({ userId: actor.id, action: 'finance.method.updated', entityType: 'PaymentMethod', entityId: params.id, changes: d, req })
  return { paymentMethod }
})

export const DELETE = guarded<{ id: string }>('finance.methods.manage', async (req, { actor, params }) => {
  const used = await prisma.paymentSubmission.count({ where: { paymentMethodId: params.id } })
  if (used > 0) { await prisma.paymentMethod.update({ where: { id: params.id }, data: { isActive: false } }); await audit({ userId: actor.id, action: 'finance.method.deactivated', entityType: 'PaymentMethod', entityId: params.id, req }); return { ok: true, deactivated: true, message: 'Method has payment history, so it was deactivated instead of deleted.' } }
  await prisma.paymentMethod.delete({ where: { id: params.id } })
  await audit({ userId: actor.id, action: 'finance.method.deleted', entityType: 'PaymentMethod', entityId: params.id, req })
  return { ok: true }
})
