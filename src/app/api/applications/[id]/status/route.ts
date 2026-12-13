import { sendTemplate } from '@/lib/templates'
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

    const submission = await prisma.formSubmission.update({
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

    await sendTemplate('application_status', submission.applicantEmail, { applicantName: submission.applicantName, applicationReference: submission.referenceNumber, status: submission.status })
    return NextResponse.json({ submission })
  } catch (error) {
    console.error('Application update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
