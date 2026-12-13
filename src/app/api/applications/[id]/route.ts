import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await deny()
  if (denied) return denied
  const { id } = await params
  try {
    const body = await request.json()
    const { status, notes, reviewedBy } = body

    const application = await prisma.formSubmission.update({
      where: { id: id },
      data: {
        status,
        reviewedAt: new Date(),
        reviewedBy
      }
    })

    // Create status history
    await prisma.applicationStatusHistory.create({
      data: {
        submissionId: id,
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
