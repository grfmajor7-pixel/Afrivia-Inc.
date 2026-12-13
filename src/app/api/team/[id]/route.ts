import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { audit } from '@/lib/audit'
import { teamSchema } from '../route'

export const PATCH = guarded<{ id: string }>('content.edit', async (req, { actor, params }) => {
  const d = await parseJson(req, teamSchema.partial())
  const member = await prisma.teamMember.update({ where: { id: params.id }, data: d })
  await audit({ userId: actor.id, action: 'team.updated', entityType: 'TeamMember', entityId: params.id, changes: d, req })
  return { member }
})
export const DELETE = guarded<{ id: string }>('content.edit', async (req, { actor, params }) => {
  await prisma.teamMember.delete({ where: { id: params.id } })
  await audit({ userId: actor.id, action: 'team.deleted', entityType: 'TeamMember', entityId: params.id, req })
  return { ok: true }
})
