import { NextRequest } from 'next/server'
import { guarded } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'

// Applicants for a program with their stated availability, filterable by day/time. Preferences only: not a confirmed schedule.
export const GET = guarded('scheduling.view', async (req: NextRequest, { actor }) => {
  const programId = req.nextUrl.searchParams.get('programId'), day = req.nextUrl.searchParams.get('day'), slot = req.nextUrl.searchParams.get('slot')
  if (!programId || !actor.canAccessProgram(programId)) throw new HttpError(404, 'Program not found')
  const subs = await prisma.formSubmission.findMany({
    where: { programId, status: { not: 'Withdrawn' }, ...(day ? { applicantAvailability: { some: { availabilityOption: { optionType: 'weekday', label: day } } } } : {}), ...(slot ? { applicantAvailability: { some: { availabilityOption: { optionType: 'time_slot', label: slot } } } } : {}) },
    orderBy: { submittedAt: 'asc' }, take: 1000,
    select: { id: true, referenceNumber: true, applicantName: true, applicantPhone: true, status: true, applicantAvailability: { select: { availabilityOption: { select: { label: true, optionType: true } } } }, paymentSubmissions: { orderBy: { createdAt: 'desc' }, take: 1, select: { status: true } } },
  })
  const assigned = await prisma.classAssignment.findMany({ where: { classGroup: { programId }, submissionId: { in: subs.map((s) => s.id) } }, select: { submissionId: true, classGroup: { select: { name: true } } } })
  const gm = new Map(assigned.map((a) => [a.submissionId, a.classGroup.name]))
  return { candidates: subs.map((s) => ({ id: s.id, reference: s.referenceNumber, name: s.applicantName, phone: s.applicantPhone, status: s.status, payment: s.paymentSubmissions[0]?.status ?? null, days: s.applicantAvailability.filter((a) => a.availabilityOption.optionType === 'weekday').map((a) => a.availabilityOption.label), times: s.applicantAvailability.filter((a) => a.availabilityOption.optionType === 'time_slot').map((a) => a.availabilityOption.label), group: gm.get(s.id) ?? null })) }
})
