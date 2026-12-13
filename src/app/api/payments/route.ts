import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: any = {}
    if (status) where.status = status

    const payments = await prisma.paymentSubmission.findMany({
      where,
      include: { submission: { include: { program: true } } },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ payments: payments.map((p: any) => ({ ...p, referenceNumber: p.submission.referenceNumber, applicantName: p.submission.applicantName, program: p.submission.program?.title })) })
  } catch (error) {
    console.error('Payments fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  try {
    const body = await request.json()
    const {
      submissionId,
      paymentMethodId,
      amount,
      currency,
      transactionId,
      paymentDate,
      proofUrl,
      declaration
    } = body

    const payment = await prisma.paymentSubmission.create({
      data: {
        submissionId,
        paymentMethodId,
        amount: Number(amount),
        currency,
        transactionId,
        paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
        proofUrl,
        declaration: declaration ?? '',
        status: 'Awaiting Verification'
      }
    })

    return NextResponse.json({ payment }, { status: 201 })
  } catch (error) {
    console.error('Payment submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
