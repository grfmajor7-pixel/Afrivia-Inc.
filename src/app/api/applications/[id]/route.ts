import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status, notes, reviewedBy } = body

    const application = await prisma.formSubmission.update({
      where: { id: params.id },
      data: {
        status,
        reviewedAt: new Date(),
        reviewedBy
      }
    })

    // Create status history
    await prisma.applicationStatusHistory.create({
      data: {
        submissionId: params.id,
        status,
        notes,
        changedBy: reviewedBy
      }
    })

    return NextResponse.json({ application })
  } catch (error) {
    console.error('Application status update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
