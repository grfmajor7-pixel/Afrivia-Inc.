import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'

export async function GET(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  const q = request.nextUrl.searchParams
  const day = (v: string | null, end: string) => (v && !isNaN(Date.parse(v)) ? new Date(v + end) : undefined)
  const range = { gte: day(q.get('from'), 'T00:00:00Z'), lte: day(q.get('to'), 'T23:59:59.999Z') }
  const period = q.get('period')
  const bucket = (d: Date) => period === 'year' ? String(d.getUTCFullYear()) : period === 'quarter' ? `${d.getUTCFullYear()} Q${Math.floor(d.getUTCMonth() / 3) + 1}` : d.toISOString().slice(0, 7)
  try {
    const [apps, payments, users, programs] = await Promise.all([
      prisma.formSubmission.findMany({ where: { submittedAt: range }, select: { status: true, submittedAt: true, program: { select: { title: true } } } }),
      prisma.paymentSubmission.groupBy({ by: ['status', 'currency'], where: { paymentDate: range }, _sum: { amount: true }, _count: { _all: true } }),
      prisma.user.groupBy({ by: ['isActive'], _count: { _all: true } }),
      prisma.program.groupBy({ by: ['status'], _count: { _all: true } }),
    ])
    const tally = (keys: string[]) => keys.reduce<Record<string, number>>((a, k) => ({ ...a, [k]: (a[k] ?? 0) + 1 }), {})
    const [verified, accepted] = await Promise.all([
      prisma.paymentSubmission.findMany({ where: { status: 'Verified', paymentDate: range }, select: { amount: true, currency: true, paymentDate: true, submission: { select: { program: { select: { title: true } } } } } }),
      prisma.formSubmission.findMany({ where: { status: 'Accepted', submittedAt: range }, select: { program: true, paymentSubmission: true } }),
    ])
    const sum = (rows: [string, number, string][]) => {
      const t = new Map<string, number>()
      for (const [label, amount, currency] of rows) t.set(`${label} (${currency})`, (t.get(`${label} (${currency})`) ?? 0) + amount)
      return Object.fromEntries([...t].sort().map(([k, v]) => [k, Math.round(v * 100) / 100]))
    }
    const owed = accepted.flatMap(({ program: p, paymentSubmission: pay }): [string, number, string][] => {
      if (!p) return []
      const fees = (p.tuitionFee ?? 0) + (p.registrationFee ?? 0) + (p.applicationFee ?? 0)
      const paid = pay?.status === 'Verified' && pay.currency === p.currency ? pay.amount : 0
      return fees > paid ? [[p.title, fees - paid, p.currency]] : []
    })
    const [signups, roleRows, programRows] = await Promise.all([
      prisma.user.findMany({ where: { createdAt: range }, select: { createdAt: true } }),
      prisma.userRole.findMany({ where: { user: { isActive: true } }, select: { role: { select: { name: true } } } }),
      prisma.program.findMany({ select: { status: true, programCommencementDate: true, programCompletionDate: true } }),
    ])
    const now = new Date()
    return NextResponse.json({
      'Program schedule (published, today)': tally(programRows.filter(p => p.status === 'Published').map(p => p.programCompletionDate && p.programCompletionDate < now ? 'Completed' : p.programCommencementDate && p.programCommencementDate <= now ? 'Active' : 'Not started or undated')),
      'Accepted per program': tally(apps.filter(a => a.status === 'Accepted').map(a => a.program?.title ?? 'No program')),
      'Rejected per program': tally(apps.filter(a => a.status === 'Rejected').map(a => a.program?.title ?? 'No program')),
      'User sign-ups by period': tally(signups.map(u => bucket(u.createdAt)).sort()),
      'Active users by role': tally(roleRows.map(r => r.role.name)),
      'Revenue by period': sum(verified.map(v => [bucket(v.paymentDate), v.amount, v.currency])),
      'Revenue by program': sum(verified.map(v => [v.submission.program?.title ?? 'No program', v.amount, v.currency])),
      'Outstanding from accepted applicants': sum(owed),
      total: apps.length,
      'Applications by status': tally(apps.map(a => a.status)),
      'Applications by program': tally(apps.map(a => a.program?.title ?? 'No program')),
      'Applications by period': tally(apps.map(a => bucket(a.submittedAt)).sort()),
      'Payments (count)': Object.fromEntries(payments.map(p => [`${p.status} (${p.currency})`, p._count._all])),
      'Payments (amount)': Object.fromEntries(payments.map(p => [`${p.status} (${p.currency})`, (p._sum.amount ?? 0).toLocaleString('en-US', { style: 'currency', currency: p.currency })])),
      'Programs by status (all time)': Object.fromEntries(programs.map(p => [p.status, p._count._all])),
      'Users (all time)': Object.fromEntries(users.map(u => [u.isActive ? 'Active' : 'Inactive', u._count._all])),
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json({ error: 'Could not load analytics' }, { status: 500 })
  }
}
