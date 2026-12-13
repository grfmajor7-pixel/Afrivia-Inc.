import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const denied = await deny()
  if (denied) return denied
  try {
    // Query each stat individually and handle failures gracefully
    const totalPrograms = await prisma.program.count().catch(() => 0)
    const activePrograms = await prisma.program.count({ where: { status: 'Published' } }).catch(() => 0)
    const totalApplications = await prisma.formSubmission.count().catch(() => 0)
    const newApplications = await prisma.formSubmission.count({ where: { status: 'Submitted' } }).catch(() => 0)
    const acceptedApplications = await prisma.formSubmission.count({ where: { status: 'Accepted' } }).catch(() => 0)
    const totalVentures = await prisma.venture.count({ where: { status: 'Published' } }).catch(() => 0)
    const pendingPayments = await prisma.paymentSubmission.count({ where: { status: { in: ['Awaiting Verification', 'AwaitingVerification'] } } }).catch(() => 0)
    const verifiedPayments = await prisma.paymentSubmission.count({ where: { status: 'Verified' } }).catch(() => 0)

    // Revenue calculation may fail if tables don't exist
    let totalRevenue = null
    try {
      const revenueByCurrency = await prisma.paymentSubmission.groupBy({
        by: ['currency'],
        where: { status: 'Verified' },
        _sum: { amount: true }
      })
      totalRevenue = revenueByCurrency.map(r => `${(r._sum.amount ?? 0).toLocaleString()} ${r.currency}`).join(', ')
    } catch {
      totalRevenue = null
    }

    // Recent activity - may fail if auditLog table doesn't exist
    let recentActivity: any[] = []
    try {
      recentActivity = await prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { email: true } } }
      })
    } catch {
      recentActivity = []
    }

    return NextResponse.json({
      stats: {
        publishedPrograms: activePrograms,
        activePrograms,
        openApplications: activePrograms,
        totalApplications,
        newApplications,
        publishedVentures: totalVentures,
        upcomingEvents: 0,
        recentEnquiries: 0,
        totalRevenue,
        recentActivity
      }
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
