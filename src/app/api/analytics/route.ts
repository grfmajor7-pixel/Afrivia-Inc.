import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const dateRange = searchParams.get('dateRange')

    const applications = await prisma.formSubmission.findMany({
      include: {
        form: {
          include: {
            program: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    const byStatus = applications.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const byProgram = applications.reduce((acc, app) => {
      const programName = app.form.program?.title || 'Unknown'
      acc[programName] = (acc[programName] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const byDate = applications.reduce((acc, app) => {
      const date = app.createdAt.toISOString().split('T')[0]
      acc[date] = (acc[date] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return NextResponse.json({
      total: applications.length,
      byStatus,
      byProgram,
      byDate
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
