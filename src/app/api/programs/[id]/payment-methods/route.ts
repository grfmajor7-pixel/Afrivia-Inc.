import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

// Replace the ordered set of payment methods assigned to a program.
export const PUT = guarded<{ id: string }>('finance.methods.manage', async (req, { actor, params }) => {
  const { methodIds } = await parseJson(req, z.object({ methodIds: z.array(z.string()).max(20) }))
  if (!actor.canAccessProgram(params.id)) throw new HttpError(404, 'Program not found')
  await prisma.$transaction(async (tx) => {
    await tx.programPaymentMethod.deleteMany({ where: { programId: params.id } })
    await tx.programPaymentMethod.createMany({ data: methodIds.map((paymentMethodId, i) => ({ programId: params.id, paymentMethodId, displayOrder: i })) })
    await audit({ userId: actor.id, action: 'finance.program_methods.updated', entityType: 'Program', entityId: params.id, changes: { methodIds }, req }, tx)
  })
  return { ok: true }
})
