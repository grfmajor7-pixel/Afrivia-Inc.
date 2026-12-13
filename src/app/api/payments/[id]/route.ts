import { guarded } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'

export const GET = guarded<{ id: string }>('finance.payments.view', async (_req, { actor, params }) => {
  const payment = await prisma.paymentSubmission.findUnique({
    where: { id: params.id },
    include: {
      paymentMethod: { select: { name: true, provider: true, accountNumber: true } },
      assignee: { select: { id: true, firstName: true, lastName: true, email: true } },
      proofs: { select: { id: true, fileName: true, mimeType: true, fileSize: true, uploadedAt: true }, orderBy: { uploadedAt: 'desc' } },
      verificationHistory: { orderBy: { verifiedAt: 'asc' }, include: { verifier: { select: { firstName: true, lastName: true, email: true } } } },
      financialTransaction: { include: { invoice: { select: { id: true, invoiceNumber: true } } } },
      submission: { select: { id: true, referenceNumber: true, applicantName: true, applicantEmail: true, applicantPhone: true, programId: true, program: { select: { title: true } } } },
    },
  })
  // 404 (not 403) for out-of-scope records so existence is not disclosed.
  if (!payment || !actor.canAccessProgram(payment.submission.programId)) throw new HttpError(404, 'Payment not found')
  return { payment }
})
