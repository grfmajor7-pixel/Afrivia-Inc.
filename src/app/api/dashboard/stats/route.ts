import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const denied = await deny()
  if (denied) return denied
  try {
    const [
      totalPrograms,
      activePrograms,
      totalApplications,
      newApplications,
      acceptedApplications,
      totalVentures,
      pendingPayments,
      verifiedPayments,
      totalRevenue
    ] = await Promise.all([
      prisma.program.count(),
      prisma.program.count({ where: { status: 'Published' } }),
      prisma.formSubmission.count(),
      prisma.formSubmission.count({ where: { status: 'Submitted' } }),
      prisma.formSubmission.count({ where: { status: 'Accepted' } }),
      prisma.venture.count({ where: { status: 'Published' } }),
      prisma.paymentSubmission.count({ where: { status: { in: ['Awaiting Verification', 'AwaitingVerification'] } } }),
      prisma.paymentSubmission.count({ where: { status: 'Verified' } }),
      prisma.financialTransaction.aggregate({
        _sum: { amount: true }
      })
    ])

    return NextResponse.json({
      stats: {
        totalPrograms,
        activePrograms,
        totalApplications,
        newApplications,
        acceptedApplications,
        totalVentures,
        pendingPayments,
        verifiedPayments,
        totalRevenue: (await prisma.paymentSubmission.groupBy({ by: ['currency'], where: { status: 'Verified' }, _sum: { amount: true } })).map(r => `${(r._sum.amount ?? 0).toLocaleString()} ${r.currency}`).join(', ')
      }
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
