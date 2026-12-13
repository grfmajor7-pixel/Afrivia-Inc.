import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

const schema = z.object({
  channel: z.enum(['WhatsApp', 'Email', 'Other']),
  status: z.enum(['Prepared', 'Sent', 'Failed']), // "Sent" = staff attests they sent it; the platform never auto-claims delivery
  notes: z.string().trim().max(500).optional(),
})

const scopeCheck = async (id: string, actor: { canAccessProgram: (p: string | null | undefined) => boolean }) => {
  const inv = await prisma.invoice.findUnique({ where: { id }, include: { transaction: { select: { paymentSubmission: { select: { submission: { select: { programId: true } } } } } } } })
  if (!inv || !actor.canAccessProgram(inv.transaction?.paymentSubmission.submission.programId)) throw new HttpError(404, 'Invoice not found')
  return inv
}

export const GET = guarded<{ id: string }>('finance.invoices.view', async (_req, { actor, params }) => {
  await scopeCheck(params.id, actor)
  const records = await prisma.invoiceDeliveryRecord.findMany({ where: { invoiceId: params.id }, orderBy: { createdAt: 'desc' }, include: { staff: { select: { firstName: true, lastName: true, email: true } } } })
  return { records }
})

export const POST = guarded<{ id: string }>('finance.invoices.send', async (req, { actor, params }) => {
  const inv = await scopeCheck(params.id, actor)
  const body = await parseJson(req, schema)
  const record = await prisma.invoiceDeliveryRecord.create({
    data: { invoiceId: inv.id, deliveryChannel: body.channel, status: body.status, notes: body.notes ?? null, deliveredBy: actor.id, deliveredAt: body.status === 'Sent' ? new Date() : null },
  })
  await audit({ userId: actor.id, action: 'finance.invoice.delivery_recorded', entityType: 'Invoice', entityId: inv.id, changes: { channel: body.channel, status: body.status }, req })
  return { record }
})
