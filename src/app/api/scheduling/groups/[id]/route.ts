import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

const load = async (id: string, actor: { canAccessProgram: (p: string) => boolean }) => { const g = await prisma.classGroup.findUnique({ where: { id }, include: { _count: { select: { assignments: true } } } }); if (!g || !actor.canAccessProgram(g.programId)) throw new HttpError(404, 'Class group not found'); return g }

// Assign (add) or remove candidates. Capacity is enforced inside the transaction.
export const POST = guarded<{ id: string }>('scheduling.assign', async (req, { actor, params }) => {
  const { submissionIds, remove } = await parseJson(req, z.object({ submissionIds: z.array(z.string()).min(1).max(200), remove: z.boolean().default(false) }))
  const g = await load(params.id, actor)
  await prisma.$transaction(async (tx) => {
    if (remove) await tx.classAssignment.deleteMany({ where: { classGroupId: g.id, submissionId: { in: submissionIds } } })
    else {
      const valid = await tx.formSubmission.findMany({ where: { id: { in: submissionIds }, programId: g.programId }, select: { id: true } })
      const existing = await tx.classAssignment.findMany({ where: { classGroupId: g.id }, select: { submissionId: true } })
      const fresh = valid.map((v) => v.id).filter((x) => !existing.some((e) => e.submissionId === x))
      if (existing.length + fresh.length > g.capacity) throw new HttpError(409, `Capacity exceeded: ${existing.length}/${g.capacity} places already used.`)
      await tx.classAssignment.createMany({ data: fresh.map((submissionId) => ({ classGroupId: g.id, submissionId, assignedBy: actor.id })), skipDuplicates: true })
    }
    const n = await tx.classAssignment.count({ where: { classGroupId: g.id } })
    await tx.classGroup.update({ where: { id: g.id }, data: { enrolledCount: n } })
    await audit({ userId: actor.id, action: remove ? 'scheduling.members_removed' : 'scheduling.members_assigned', entityType: 'ClassGroup', entityId: g.id, changes: { count: submissionIds.length }, req }, tx)
  })
  return { ok: true }
})

export const PATCH = guarded<{ id: string }>('scheduling.edit', async (req, { actor, params }) => {
  const d = await parseJson(req, z.object({ name: z.string().trim().min(2).max(80), days: z.array(z.string()).min(1), timeSlot: z.string().trim().min(2), capacity: z.number().int().min(1), startDate: z.string(), endDate: z.string(), isActive: z.boolean() }).partial())
  const g = await load(params.id, actor)
  if (d.capacity !== undefined && d.capacity < g._count.assignments) throw new HttpError(409, 'Capacity cannot be lower than the number of assigned candidates')
  const { days, startDate, endDate, ...rest } = d
  await prisma.classGroup.update({ where: { id: g.id }, data: { ...rest, ...(days ? { dayOfWeek: days.join(', ') } : {}), ...(startDate ? { startDate: new Date(startDate) } : {}), ...(endDate ? { endDate: new Date(endDate) } : {}) } })
  await audit({ userId: actor.id, action: 'scheduling.group_updated', entityType: 'ClassGroup', entityId: g.id, changes: d, req })
  return { ok: true }
})

export const DELETE = guarded<{ id: string }>('scheduling.edit', async (req, { actor, params }) => {
  const g = await load(params.id, actor)
  await prisma.classGroup.delete({ where: { id: g.id } })
  await audit({ userId: actor.id, action: 'scheduling.group_deleted', entityType: 'ClassGroup', entityId: g.id, changes: { name: g.name }, req })
  return { ok: true }
})
