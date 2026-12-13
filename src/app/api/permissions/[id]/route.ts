import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

export const PATCH = guarded<{ id: string }>('permissions.edit', async (req, { actor, params }) => {
  const d = await parseJson(req, z.object({ name: z.string().trim().min(2).max(80).optional(), category: z.string().trim().min(2).max(40).optional(), description: z.string().trim().max(300).optional() }))
  const p = await prisma.permission.findUnique({ where: { id: params.id } })
  if (!p) throw new HttpError(404, 'Permission not found')
  // identifier is immutable: code and role assignments depend on it. System permissions may only change description.
  const data = p.isSystem ? { description: d.description } : d
  const permission = await prisma.permission.update({ where: { id: p.id }, data })
  await audit({ userId: actor.id, action: 'permission.updated', entityType: 'Permission', entityId: p.id, changes: data, req })
  return { permission }
})

export const DELETE = guarded<{ id: string }>('permissions.delete', async (req, { actor, params }) => {
  const p = await prisma.permission.findUnique({ where: { id: params.id }, include: { roles: { select: { role: { select: { name: true } } } } } })
  if (!p) throw new HttpError(404, 'Permission not found')
  if (p.isSystem) throw new HttpError(409, 'System permissions cannot be deleted')
  if (p.roles.length && req.nextUrl.searchParams.get('confirm') !== '1')
    throw new HttpError(409, `This permission is assigned to ${p.roles.length} role(s): ${p.roles.map((r) => r.role.name).join(', ')}. Confirm to remove it from them and delete.`, { code: 'IN_USE', roles: p.roles.map((r) => r.role.name) })
  await prisma.$transaction(async (tx) => {
    await tx.permission.delete({ where: { id: p.id } })
    await audit({ userId: actor.id, action: 'permission.deleted', entityType: 'Permission', entityId: p.id, changes: { identifier: p.identifier, removedFromRoles: p.roles.map((r) => r.role.name) }, req }, tx)
  })
  return { ok: true }
})
