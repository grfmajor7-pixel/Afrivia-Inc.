import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { audit } from '@/lib/audit'

export const PATCH = guarded<{ id: string }>('enquiries.manage', async (req, { actor, params }) => {
  const { status } = await parseJson(req, z.object({ status: z.enum(['New', 'InProgress', 'Responded', 'Closed']) }))
  const enquiry = await prisma.contactEnquiry.update({ where: { id: params.id }, data: { status, ...(status === 'Responded' ? { respondedAt: new Date(), respondedBy: actor.id } : {}) } })
  await audit({ userId: actor.id, action: 'enquiry.status_changed', entityType: 'ContactEnquiry', entityId: params.id, changes: { status }, req })
  return { enquiry }
})
