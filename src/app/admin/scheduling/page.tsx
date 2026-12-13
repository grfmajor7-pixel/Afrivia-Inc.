import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'

export default async function SchedulingPage() {
  if (await deny()) return <p className="p-6">You do not have permission to view scheduling.</p>
  const rows = await prisma.applicantAvailability.findMany({ include: { submission: true, program: true, availabilityOption: true } })
  return (
    <div className="space-y-2 p-6">
      <h1 className="text-3xl font-bold">Applicant availability</h1>
      {rows.length === 0 && <p>No applicant has submitted availability yet.</p>}
      {rows.map(r => <p key={r.id} className="border-b py-2">{r.submission.applicantName} · {r.program.title} · {r.availabilityOption.label}</p>)}
    </div>
  )
}
