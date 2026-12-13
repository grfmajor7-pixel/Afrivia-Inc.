import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'
import { ventureSchema } from '../route'

export const PATCH = guarded<{ id: string }>('ventures.edit', async (req, { actor, params }) => {
  const { slug: _s, ...d } = await parseJson(req, ventureSchema.partial())
  if (d.status && ['Published', 'Active'].includes(d.status) && !actor.can('ventures.publish')) throw new HttpError(403, 'Missing permission: ventures.publish')
  const venture = await prisma.venture.update({ where: { id: params.id }, data: d })
  await audit({ userId: actor.id, action: 'venture.updated', entityType: 'Venture', entityId: venture.id, changes: d, req })
  return { venture }
})

export const DELETE = guarded<{ id: string }>('ventures.delete', async (req, { actor, params }) => {
  await prisma.venture.update({ where: { id: params.id }, data: { status: 'Archived' } }) // soft delete
  await audit({ userId: actor.id, action: 'venture.archived', entityType: 'Venture', entityId: params.id, req })
  return { ok: true, archived: true }
})
