import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'
import { StatusButtons } from '@/components/admin/status-buttons'

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  if (await deny()) return <p className="p-6">You do not have permission to view applications.</p>
  const a = await prisma.formSubmission.findUnique({ where: { id: (await params).id }, include: { program: true, answers: true, notes: true, paymentSubmission: true } })
  if (!a) notFound()
  const details = a.notes.filter(n => n.authorId === 'applicant').flatMap(n => { try { return Object.entries(JSON.parse(n.note)) } catch { return [] } })
  const rows: [string, unknown][] = [['Reference', a.referenceNumber], ['Email', a.applicantEmail], ['Phone', a.applicantPhone], ['Program', a.program?.title], ['Submitted', a.submittedAt.toISOString().slice(0, 10)], ['Status', a.status], ['Payment', a.paymentSubmission && `${a.paymentSubmission.amount} ${a.paymentSubmission.currency} (${a.paymentSubmission.status})`], ...details]
  return (
    <div className="max-w-3xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">{a.applicantName}</h1>
      <dl>{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b py-1"><dt>{k}</dt><dd>{String(v || '—')}</dd></div>)}</dl>
      <StatusButtons id={a.id} status={a.status} />
    </div>
  )
}
