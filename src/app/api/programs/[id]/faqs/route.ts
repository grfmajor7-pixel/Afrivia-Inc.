import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

export const PUT = guarded<{ id: string }>('programs.edit', async (req, { actor, params }) => {
  const { faqs } = await parseJson(req, z.object({ faqs: z.array(z.object({ question: z.string().trim().min(3).max(300), answer: z.string().trim().min(2).max(3000) })).max(50) }))
  if (!actor.canAccessProgram(params.id)) throw new HttpError(404, 'Program not found')
  await prisma.$transaction(async (tx) => {
    await tx.programFAQ.deleteMany({ where: { programId: params.id } })
    await tx.programFAQ.createMany({ data: faqs.map((f, i) => ({ programId: params.id, ...f, displayOrder: i })) })
    await audit({ userId: actor.id, action: 'program.faqs_updated', entityType: 'Program', entityId: params.id, changes: { count: faqs.length }, req }, tx)
  })
  return { ok: true }
})
