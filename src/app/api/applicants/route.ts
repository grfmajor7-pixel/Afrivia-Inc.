import { guarded } from '@/lib/api'
import { prisma } from '@/lib/prisma'

// One row per person (by email), across all their applications the actor may see.
export const GET = guarded('applications.view', async (_req, { actor }) => {
  const subs = await prisma.formSubmission.findMany({
    where: actor.applicationWhere(), orderBy: { submittedAt: 'desc' }, take: 2000,
    select: { id: true, applicantName: true, applicantEmail: true, applicantPhone: true, referenceNumber: true, status: true, submittedAt: true, program: { select: { title: true } } },
  })
  const map = new Map<string, { name: string; email: string; phone: string | null; applications: { id: string; reference: string; program: string; status: string; submittedAt: Date }[] }>()
  for (const s of subs) {
    const k = s.applicantEmail.toLowerCase()
    const e = map.get(k) ?? { name: s.applicantName, email: k, phone: s.applicantPhone, applications: [] }
    e.applications.push({ id: s.id, reference: s.referenceNumber, program: s.program?.title ?? '—', status: s.status, submittedAt: s.submittedAt })
    map.set(k, e)
  }
  return { applicants: [...map.values()] }
})
