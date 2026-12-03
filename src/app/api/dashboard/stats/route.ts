import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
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
      prisma.paymentSubmission.count({ where: { status: 'Awaiting Verification' } }),
      prisma.paymentSubmission.count({ where: { status: 'Verified' } }),
      prisma.financialTransaction.aggregate({
        _sum: { amount: true },
        where: { status: 'Completed' }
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
        totalRevenue: totalRevenue._sum.amount || 0
      }
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
