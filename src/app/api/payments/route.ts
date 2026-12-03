import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: any = {}
    if (status) where.status = status

    const payments = await prisma.paymentSubmission.findMany({
      where,
      include: {
        formSubmission: {
          include: {
            form: {
              include: {
                program: true
              }
            }
          }
        },
        verificationHistory: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ payments })
  } catch (error) {
    console.error('Payments fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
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
      verifiedBy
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
        status: 'Awaiting Verification'
      }
    })

    return NextResponse.json({ payment }, { status: 201 })
  } catch (error) {
    console.error('Payment submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
