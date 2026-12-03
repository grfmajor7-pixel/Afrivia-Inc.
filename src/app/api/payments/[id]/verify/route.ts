import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await request.json()
    const { verified, notes, verifiedBy } = body

    const existing = await prisma.paymentSubmission.findUnique({
      where: { id },
      include: {
        submission: { include: { program: true } },
        paymentMethod: true
      }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    const newStatus = verified ? 'Verified' : 'Rejected'

    const payment = await prisma.paymentSubmission.update({
      where: { id },
      data: {
        status: newStatus,
        verifiedAt: new Date(),
        verifiedBy,
        ...(verified ? {} : { rejectionReason: notes })
      }
    })

    // Create verification history record
    await prisma.paymentVerificationHistory.create({
      data: {
        paymentSubmissionId: id,
        verifiedBy,
        previousStatus: existing.status,
        newStatus,
        notes: notes ?? ''
      }
    })

    // If verified, create financial transaction and invoice
    if (verified) {
      const transaction = await prisma.financialTransaction.create({
        data: {
          paymentSubmissionId: id,
          amount: payment.amount,
          currency: payment.currency,
          transactionType: 'Payment Received',
          reference: payment.transactionId
        }
      })

      const programName = existing.submission.program?.title ?? 'Program application'

      const invoice = await prisma.invoice.create({
        data: {
          invoiceNumber: `INV-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          applicantName: existing.submission.applicantName,
          applicantEmail: existing.submission.applicantEmail,
          referenceNumber: existing.submission.referenceNumber,
          programName,
          description: `Payment for ${programName}`,
          totalAmount: payment.amount,
          currency: payment.currency,
          paymentMethod: existing.paymentMethod.name,
          transactionRef: payment.transactionId,
          status: 'Issued',
          issuedBy: verifiedBy,
          items: {
            create: {
              transactionId: transaction.id,
              description: `Payment for ${programName}`,
              amount: payment.amount,
              currency: payment.currency
            }
          }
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
