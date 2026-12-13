import { NextRequest } from 'next/server'
import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

export const GET = guarded('scheduling.view', async (req: NextRequest, { actor }) => {
  const programId = req.nextUrl.searchParams.get('programId')
  if (!programId || !actor.canAccessProgram(programId)) throw new HttpError(404, 'Program not found')
  const groups = await prisma.classGroup.findMany({ where: { programId }, orderBy: { createdAt: 'asc' }, include: { assignments: { select: { id: true, submissionId: true } } } })
  const subs = await prisma.formSubmission.findMany({ where: { id: { in: groups.flatMap((g) => g.assignments.map((a) => a.submissionId)) } }, select: { id: true, applicantName: true, applicantPhone: true, referenceNumber: true } })
  const byId = new Map(subs.map((s) => [s.id, s]))
  return { groups: groups.map((g) => ({ id: g.id, name: g.name, days: g.dayOfWeek, timeSlot: g.timeSlot, capacity: g.capacity, startDate: g.startDate, endDate: g.endDate, isActive: g.isActive, members: g.assignments.map((a) => ({ assignmentId: a.id, ...byId.get(a.submissionId)! })).filter((m) => m.id) })) }
})

const schema = z.object({ programId: z.string(), name: z.string().trim().min(2).max(80), days: z.array(z.string()).min(1).max(7), timeSlot: z.string().trim().min(2).max(80), capacity: z.number().int().min(1).max(1000), startDate: z.string(), endDate: z.string() })
export const POST = guarded('scheduling.edit', async (req, { actor }) => {
  const d = await parseJson(req, schema)
  if (!actor.canAccessProgram(d.programId)) throw new HttpError(404, 'Program not found')
  const group = await prisma.classGroup.create({ data: { programId: d.programId, name: d.name, dayOfWeek: d.days.join(', '), timeSlot: d.timeSlot, capacity: d.capacity, startDate: new Date(d.startDate), endDate: new Date(d.endDate) } })
  await audit({ userId: actor.id, action: 'scheduling.group_created', entityType: 'ClassGroup', entityId: group.id, changes: { name: d.name }, req })
  return Response.json({ group }, { status: 201 })
})
