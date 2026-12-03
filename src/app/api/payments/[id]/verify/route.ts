import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { verified, notes, verifiedBy } = body

    const payment = await prisma.paymentSubmission.update({
      where: { id: params.id },
      data: {
        status: verified ? 'Verified' : 'Rejected',
        verifiedAt: new Date(),
        verifiedBy
      }
    })

    // Create verification history record
    await prisma.paymentVerificationHistory.create({
      data: {
        paymentId: params.id,
        verifiedBy,
        status: verified ? 'Verified' : 'Rejected',
        notes
      }
    })

    // If verified, create financial transaction and invoice
    if (verified) {
      const transaction = await prisma.financialTransaction.create({
        data: {
          paymentId: params.id,
          amount: payment.amount,
          currency: payment.currency,
          transactionType: 'Payment Received',
          status: 'Completed'
        }
      })

      const invoice = await prisma.invoice.create({
        data: {
          transactionId: transaction.id,
          invoiceNumber: `INV-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
          recipientName: payment.formSubmission.applicantName,
          recipientEmail: payment.formSubmission.applicantEmail,
          amount: payment.amount,
          currency: payment.currency,
          status: 'Issued'
        }
      })

      return NextResponse.json({ payment, transaction, invoice })
    }

    return NextResponse.json({ payment })
  } catch (error) {
    console.error('Payment verification error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
