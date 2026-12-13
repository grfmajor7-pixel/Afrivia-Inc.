import { NextRequest } from 'next/server'
import { z } from 'zod'
import { guarded } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'
import { respond, type Table } from '@/lib/export'

const q = z.object({
  format: z.enum(['json', 'csv', 'xlsx', 'pdf']).default('json'), granularity: z.enum(['day', 'week', 'month']).default('day'),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  programId: z.string().optional(), methodId: z.string().optional(), officerId: z.string().optional(),
})
const periodKey = (d: Date, g: 'day' | 'week' | 'month') => {
  if (g === 'month') return d.toISOString().slice(0, 7)
  if (g === 'day') return d.toISOString().slice(0, 10)
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); const day = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - day) // ISO week starting Monday
  return `week of ${t.toISOString().slice(0, 10)}`
}
const r2 = (n: number) => Math.round(n * 100) / 100

// "Claims" (submitted payments) and "verified receipts" (financial transactions) are reported separately.
export const GET = guarded('finance.reports.view', async (req: NextRequest, { actor }) => {
  const p = q.parse(Object.fromEntries(req.nextUrl.searchParams))
  if (p.format !== 'json' && !actor.can('finance.payments.export')) throw new HttpError(403, 'Missing permission: finance.payments.export')
  const from = new Date((p.from ?? new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10)) + 'T00:00:00Z')
  const to = new Date((p.to ?? new Date().toISOString().slice(0, 10)) + 'T23:59:59Z')
  const scope = actor.allPrograms ? {} : { submission: { programId: { in: actor.assignedProgramIds } } }
  const pay = await prisma.paymentSubmission.findMany({
    where: { ...scope, createdAt: { gte: from, lte: to }, ...(p.methodId ? { paymentMethodId: p.methodId } : {}), ...(p.programId ? { submission: { programId: p.programId } } : {}), ...(p.officerId ? { OR: [{ verifiedBy: p.officerId }, { assignedTo: p.officerId }] } : {}) },
    include: { paymentMethod: { select: { name: true } }, submission: { select: { program: { select: { title: true } } } }, financialTransaction: { select: { amount: true, transactionDate: true } }, verificationHistory: { include: { verifier: { select: { email: true } } } } },
  })
  type Agg = { claims: number; claimed: number; verified: number; verifiedAmount: number; rejected: number }
  const mk = (): Agg => ({ claims: 0, claimed: 0, verified: 0, verifiedAmount: 0, rejected: 0 })
  const byPeriod = new Map<string, Agg>(), byProgram = new Map<string, Agg>(), byMethod = new Map<string, Agg>()
  const officers = new Map<string, { verified: number; rejected: number; other: number }>()
  const add = (m: Map<string, Agg>, k: string, fn: (a: Agg) => void) => { const a = m.get(k) ?? mk(); fn(a); m.set(k, a) }
  for (const x of pay) {
    const cur = `${x.currency}`
    const claim = (a: Agg) => { a.claims++; a.claimed += x.amount; if (x.status === 'Rejected') a.rejected++ }
    add(byPeriod, `${periodKey(x.createdAt, p.granularity)} (${cur})`, claim); add(byProgram, `${x.submission.program?.title ?? 'Unassigned'} (${cur})`, claim); add(byMethod, `${x.paymentMethod.name} (${cur})`, claim)
    if (x.status === 'Verified' && x.financialTransaction) {
      const ver = (a: Agg) => { a.verified++; a.verifiedAmount += x.financialTransaction!.amount }
      add(byPeriod, `${periodKey(x.financialTransaction.transactionDate, p.granularity)} (${cur})`, ver); add(byProgram, `${x.submission.program?.title ?? 'Unassigned'} (${cur})`, ver); add(byMethod, `${x.paymentMethod.name} (${cur})`, ver)
    }
    for (const h of x.verificationHistory) if (h.verifier && h.verifiedAt >= from && h.verifiedAt <= to) { const o = officers.get(h.verifier.email) ?? { verified: 0, rejected: 0, other: 0 }; if (h.newStatus === 'Verified') o.verified++; else if (h.newStatus === 'Rejected') o.rejected++; else o.other++; officers.set(h.verifier.email, o) }
  }
  const aggTable = (title: string, first: string, m: Map<string, Agg>): Table => ({ title, columns: [first, 'Claims submitted', 'Amount claimed (unverified)', 'Rejected claims', 'Verified payments', 'Verified revenue'], rows: [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, a]) => [k, a.claims, r2(a.claimed), a.rejected, a.verified, r2(a.verifiedAmount)]) })
  const tables: Table[] = [
    aggTable(`By ${p.granularity}`, 'Period', byPeriod), aggTable('By program', 'Program', byProgram), aggTable('By payment method', 'Method', byMethod),
    { title: 'Finance officer activity', columns: ['Officer', 'Verified', 'Rejected', 'Other status changes'], rows: [...officers.entries()].map(([k, o]) => [k, o.verified, o.rejected, o.other]) },
  ]
  if (p.format === 'json') return { range: { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) }, tables, note: 'Revenue counts verified payments only. Currencies are never summed together.' }
  await audit({ userId: actor.id, action: 'finance.report.exported', entityType: 'FinanceReport', changes: { ...p }, req })
  return respond(p.format, `finance-report-${p.from ?? 'last30'}-${p.to ?? 'today'}`, 'Financial report', tables)
})
