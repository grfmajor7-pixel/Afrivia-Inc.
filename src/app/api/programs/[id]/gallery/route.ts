import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

export const PUT = guarded<{ id: string }>('programs.edit', async (req, { actor, params }) => {
  const { items } = await parseJson(req, z.object({ items: z.array(z.object({ url: z.string().trim().min(1).max(500), caption: z.string().trim().max(200).nullable().optional() })).max(30) }))
  if (!actor.canAccessProgram(params.id)) throw new HttpError(404, 'Program not found')
  await prisma.$transaction(async (tx) => {
    await tx.programMedia.deleteMany({ where: { programId: params.id, mediaType: 'gallery' } })
    await tx.programMedia.createMany({ data: items.map((x, i) => ({ programId: params.id, mediaType: 'gallery', url: x.url, caption: x.caption ?? null, displayOrder: i })) })
    await audit({ userId: actor.id, action: 'program.gallery_updated', entityType: 'Program', entityId: params.id, changes: { count: items.length }, req }, tx)
  })
  return { ok: true }
})
