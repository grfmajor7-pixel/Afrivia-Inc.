import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'
import { nextInvoiceNumber } from '@/lib/invoice-number'

// Correction workflow: the old invoice is kept (status "Superseded") and a new numbered invoice replaces it.
// Requires a reason and finance.invoices.create; the one-invoice-per-transaction constraint is preserved.
export const POST = guarded<{ id: string }>('finance.invoices.create', async (req, { actor, params }) => {
  const { reason } = await parseJson(req, z.object({ reason: z.string().trim().min(5).max(500) }))
  const out = await prisma.$transaction(async (tx) => {
    const old = await tx.invoice.findUnique({ where: { id: params.id }, include: { transaction: { select: { paymentSubmission: { select: { submission: { select: { programId: true } } } } } } } })
    if (!old || !actor.canAccessProgram(old.transaction?.paymentSubmission.submission.programId)) throw new HttpError(404, 'Invoice not found')
    if (old.status !== 'Paid' || !old.transactionId) throw new HttpError(409, `Only a current "Paid" invoice can be reissued (this one is ${old.status}).`)
    const txnId = old.transactionId
    await tx.invoice.update({ where: { id: old.id }, data: { status: 'Superseded', transactionId: null } })
    const invoice = await tx.invoice.create({
      data: { invoiceNumber: await nextInvoiceNumber(tx), transactionId: txnId, applicantName: old.applicantName, applicantEmail: old.applicantEmail, referenceNumber: old.referenceNumber, programName: old.programName, description: old.description, totalAmount: old.totalAmount, currency: old.currency, paymentMethod: old.paymentMethod, transactionRef: old.transactionRef, status: 'Paid', issuedBy: actor.id, reissueOfId: old.id, reissueReason: reason,
        items: { create: [{ transactionId: txnId, description: old.description, amount: old.totalAmount, currency: old.currency }] } },
      select: { id: true, invoiceNumber: true },
    })
    await audit({ userId: actor.id, action: 'finance.invoice.reissued', entityType: 'Invoice', entityId: invoice.id, changes: { replaces: old.invoiceNumber, reason }, req }, tx)
    return invoice
  }).catch((e) => { if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new HttpError(409, 'An invoice already exists for this transaction'); throw e })
  return out
})
