import { guarded } from '@/lib/api'
import { prisma } from '@/lib/prisma'

// Every figure comes from DB rows. "Revenue" counts ONLY verified payments (which have a FinancialTransaction).
export const GET = guarded('finance.dashboard.view', async (_req, { actor }) => {
  const scope = actor.allPrograms ? {} : { submission: { programId: { in: actor.assignedProgramIds } } }
  const payments = await prisma.paymentSubmission.findMany({
    where: scope,
    select: { status: true, amount: true, currency: true, createdAt: true, paymentMethod: { select: { name: true } }, submission: { select: { program: { select: { id: true, title: true } } } }, financialTransaction: { select: { amount: true, transactionDate: true } } },
  })
  const counts: Record<string, number> = {}
  const revenueByProgram: Record<string, { title: string; currency: string; total: number; verified: number; pending: number }> = {}
  const revenueByMethod: Record<string, number> = {}
  const revenueByDay: Record<string, number> = {}
  let verifiedRevenue = 0
  for (const p of payments) {
    counts[p.status] = (counts[p.status] ?? 0) + 1
    const prog = p.submission.program
    const key = `${prog?.id ?? 'none'}:${p.currency}`
    const row = (revenueByProgram[key] ??= { title: prog?.title ?? 'Unassigned', currency: p.currency, total: 0, verified: 0, pending: 0 })
    row.total++
    if (p.status === 'Verified' && p.financialTransaction) {
      verifiedRevenue += p.financialTransaction.amount
      row.verified += p.financialTransaction.amount
      revenueByMethod[p.paymentMethod.name] = (revenueByMethod[p.paymentMethod.name] ?? 0) + p.financialTransaction.amount
      const d = p.financialTransaction.transactionDate.toISOString().slice(0, 10)
      revenueByDay[d] = (revenueByDay[d] ?? 0) + p.financialTransaction.amount
    } else if (['AwaitingVerification', 'UnderReview', 'AdditionalInfoRequired'].includes(p.status)) row.pending += p.amount
  }
  const recentInvoices = await prisma.invoice.findMany({ orderBy: { issuedAt: 'desc' }, take: 5, select: { id: true, invoiceNumber: true, applicantName: true, totalAmount: true, currency: true, issuedAt: true, status: true } })
  return {
    totalSubmissions: payments.length,
    awaitingVerification: (counts.AwaitingVerification ?? 0) + (counts.UnderReview ?? 0) + (counts.AdditionalInfoRequired ?? 0),
    verified: counts.Verified ?? 0, rejected: counts.Rejected ?? 0, counts,
    verifiedRevenue, note: 'Revenue = verified payments only. Mixed currencies are not summed across programs; see per-program rows.',
    revenueByProgram: Object.values(revenueByProgram), revenueByMethod, revenueByDay, recentInvoices,
  }
})
