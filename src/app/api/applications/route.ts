import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const program = searchParams.get('program')

    const where: any = {}
    if (status) where.status = status
    if (program) where.programId = program

    const applications = await prisma.formSubmission.findMany({
      where,
      include: {
        form: {
          include: {
            program: true
          }
        },
        applicantAvailability: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ applications })
  } catch (error) {
    console.error('Applications fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      formId,
      applicantName,
      applicantEmail,
      applicantPhone,
      answers,
      paymentProof,
      transactionId,
      paymentAmount,
      preferredDays,
      preferredTime
    } = body

    // Generate reference number
    const referenceNumber = `AFR-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    const submission = await prisma.formSubmission.create({
      data: {
        formId,
        referenceNumber,
        applicantName,
        applicantEmail,
        applicantPhone,
        answers: typeof answers === 'string' ? answers : JSON.stringify(answers),
        paymentProof,
        transactionId,
        paymentAmount: paymentAmount ? Number(paymentAmount) : null,
        status: 'Submitted'
      }
    })

    // Create availability record if provided
    if (preferredDays && preferredDays.length > 0) {
      await prisma.applicantAvailability.create({
        data: {
          submissionId: submission.id,
          preferredDays: typeof preferredDays === 'string' ? preferredDays : JSON.stringify(preferredDays),
          preferredTime
        }
      })
    }

    return NextResponse.json({ submission, referenceNumber }, { status: 201 })
  } catch (error) {
    console.error('Application submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
