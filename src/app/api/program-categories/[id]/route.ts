import { z } from 'zod'
import { guarded, parseJson, slugify } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

export const PATCH = guarded<{ id: string }>('programs.edit', async (req, { actor, params }) => {
  const d = await parseJson(req, z.object({ name: z.string().trim().min(2).max(80).optional(), description: z.string().max(300).optional(), displayOrder: z.number().int().optional() }))
  const category = await prisma.programCategory.update({ where: { id: params.id }, data: { ...d, ...(d.name ? { slug: slugify(d.name) } : {}) } })
  await audit({ userId: actor.id, action: 'program-category.updated', entityType: 'ProgramCategory', entityId: params.id, changes: d, req })
  return { category }
})

export const DELETE = guarded<{ id: string }>('programs.delete', async (req, { actor, params }) => {
  const n = await prisma.program.count({ where: { categoryId: params.id } })
  if (n > 0) throw new HttpError(409, `${n} program(s) use this category. Move them to another category first.`)
  await prisma.programCategory.delete({ where: { id: params.id } })
  await audit({ userId: actor.id, action: 'program-category.deleted', entityType: 'ProgramCategory', entityId: params.id, req })
  return { ok: true }
})
