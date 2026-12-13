import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { audit } from '@/lib/audit'

export const teamSchema = z.object({
  name: z.string().trim().min(2).max(120), position: z.string().trim().min(2).max(120), biography: z.string().trim().min(2).max(4000),
  photograph: z.string().max(500).nullable().optional(), linkedInUrl: z.string().url().nullable().optional(),
  displayOrder: z.number().int().default(0), isActive: z.boolean().default(false), // unpublished until an admin ticks Published
})
export const GET = guarded(['content.view', 'content.edit'], async () => ({ members: await prisma.teamMember.findMany({ orderBy: { displayOrder: 'asc' } }) }))
export const POST = guarded('content.edit', async (req, { actor }) => {
  const d = await parseJson(req, teamSchema)
  const member = await prisma.teamMember.create({ data: d })
  await audit({ userId: actor.id, action: 'team.created', entityType: 'TeamMember', entityId: member.id, req })
  return Response.json({ member }, { status: 201 })
})
