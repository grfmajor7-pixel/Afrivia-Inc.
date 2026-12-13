import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/http-error'
import { toCents } from '@/lib/forms/engine'
import { verifyUpload, type StoredUpload } from '@/lib/uploads'
import { amountDue } from '@/lib/apply'

export type ClaimInput = { methodId: string; amount: number; currency: string; transactionId: string; paymentDate: string; paymentTime?: string; proof?: string }
export type ValidClaim = { method: { id: string; requiresProof: boolean }; amount: number; currency: string; transactionId: string; date: Date; time?: string; proof: StoredUpload | null; required: number }
type ProgramForClaim = {
  currency: string; requirePaymentProof: boolean; registrationFee: number | null; applicationFee: number | null; tuitionFee: number | null
  paymentMethods: { paymentMethodId: string; paymentMethod: { id: string; currency: string; requiresReference: boolean; requiresProof: boolean } }[]
}

/** Single source of truth for payment-claim rules, used by the initial submission and by corrected resubmissions. */
export async function validateClaim(program: ProgramForClaim, p: ClaimInput): Promise<ValidClaim> {
  const link = program.paymentMethods.find((m) => m.paymentMethodId === p.methodId)
  if (!link) throw new HttpError(422, 'Selected payment method is not available for this program', { fields: { 'payment.methodId': 'Choose an available payment method' } })
  const m = link.paymentMethod
  const pe: Record<string, string> = {}
  if (m.requiresReference && !p.transactionId) pe['payment.transactionId'] = 'Transaction ID / reference is required'
  if (p.currency.toUpperCase() !== m.currency.toUpperCase()) pe['payment.currency'] = `This payment method accepts ${m.currency}`
  const due = amountDue(program)
  if (toCents(p.amount) < toCents(due)) pe['payment.amount'] = `Amount must be at least ${program.currency} ${due.toFixed(2)}`
  const pd = new Date(p.paymentDate + 'T00:00:00Z')
  if (Number.isNaN(pd.getTime()) || pd.getTime() > Date.now() + 86_400_000) pe['payment.paymentDate'] = 'Payment date cannot be in the future'
  let proof: StoredUpload | null = null
  if ((program.requirePaymentProof || m.requiresProof) && !p.proof) pe['payment.proof'] = 'Upload your proof of payment'
  if (p.proof) { try { proof = verifyUpload(p.proof) } catch { pe['payment.proof'] = 'Proof upload is invalid or expired. Please upload again.' } }
  if (Object.keys(pe).length) throw new HttpError(422, 'Please correct the payment details', { fields: pe })
  if (p.transactionId) {
    // A transaction reference already used on a live claim is a strong duplicate/fraud signal.
    const dup = await prisma.paymentSubmission.findFirst({ where: { transactionId: p.transactionId, paymentMethodId: m.id, status: { notIn: ['Rejected', 'Reversed'] } }, select: { id: true } })
    if (dup) throw new HttpError(409, 'This transaction ID has already been submitted. Contact AFRIVIA if you believe this is a mistake.', { fields: { 'payment.transactionId': 'Already submitted' } })
  }
  return { method: { id: m.id, requiresProof: m.requiresProof }, amount: p.amount, currency: p.currency.toUpperCase(), transactionId: p.transactionId, date: pd, time: p.paymentTime, proof, required: due }
}
