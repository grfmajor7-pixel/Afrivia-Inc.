import { NextRequest } from 'next/server'
import { z } from 'zod'
import { guarded } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { audit } from '@/lib/audit'
import { respond, type Table } from '@/lib/export'

const q = z.object({ format: z.enum(['csv', 'xlsx', 'pdf']).default('csv'), programId: z.string().optional(), status: z.string().optional(), from: z.string().optional(), to: z.string().optional() })

export const GET = guarded('applications.export', async (req: NextRequest, { actor }) => {
  const p = q.parse(Object.fromEntries(req.nextUrl.searchParams))
  const subs = await prisma.formSubmission.findMany({
    where: { ...actor.applicationWhere(), ...(p.programId ? { programId: p.programId } : {}), ...(p.status ? { status: p.status } : {}),
      ...(p.from || p.to ? { submittedAt: { ...(p.from ? { gte: new Date(p.from) } : {}), ...(p.to ? { lte: new Date(p.to + 'T23:59:59Z') } : {}) } } : {}) },
    orderBy: { submittedAt: 'desc' }, take: 5000,
    include: { program: { select: { title: true } }, assignee: { select: { email: true } }, paymentSubmissions: { orderBy: { createdAt: 'desc' }, take: 1, select: { status: true } } },
  })
  // Answer columns come from each submission's own snapshot, so exports stay correct across form versions.
  const labels: string[] = []
  const answerMaps = subs.map((s) => {
    const snap = JSON.parse(s.formSnapshot || '{}') as { fields?: { id: string; label: string; type: string }[] }; const ans = JSON.parse(s.answersJson || '{}') as Record<string, unknown>
    const m = new Map<string, string>()
    for (const f of snap.fields ?? []) if (f.id in ans && f.type !== 'consent') { const v = ans[f.id]; m.set(f.label, FILE.includes(f.type) ? '(file uploaded)' : f.type === 'address' && v && typeof v === 'object' ? Object.values(v as object).filter(Boolean).join(', ') : Array.isArray(v) ? v.join('; ') : String(v)); if (!labels.includes(f.label)) labels.push(f.label) }
    return m
  })
  const columns = ['Reference', 'Applicant', 'Email', 'Phone', 'Program', 'Status', 'Payment', 'Submitted', 'Assigned to', ...labels]
  const rows = subs.map((s, i) => [s.referenceNumber, s.applicantName, s.applicantEmail, s.applicantPhone, s.program?.title ?? '', s.status, s.paymentSubmissions[0]?.status ?? '', s.submittedAt.toISOString().slice(0, 16).replace('T', ' '), s.assignee?.email ?? '', ...labels.map((l) => answerMaps[i].get(l) ?? '')])
  const tables: Table[] = [{ title: 'Applications', columns: p.format === 'pdf' ? columns.slice(0, 9) : columns, rows: p.format === 'pdf' ? rows.map((r) => r.slice(0, 9)) : rows }]
  await audit({ userId: actor.id, action: 'application.exported', entityType: 'FormSubmission', changes: { format: p.format, count: subs.length, filters: { programId: p.programId, status: p.status, from: p.from, to: p.to } }, req })
  return respond(p.format, `applications-${new Date().toISOString().slice(0, 10)}`, 'Applications', tables)
})
const FILE = ['file', 'image_upload', 'multi_file']
