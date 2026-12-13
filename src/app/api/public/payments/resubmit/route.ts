import { NextRequest } from 'next/server'
import { z } from 'zod'
import { open, parseJson, clientIp } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/http-error'
import { rateLimit } from '@/lib/rate-limit'
import { validateClaim } from '@/lib/payment-claim'
import { amountDue } from '@/lib/apply'

// Corrected payment details after a rejection / info request. Reference number + the email used on the application
// act as the credential. Previous claims and proofs are never overwritten: this adds a NEW claim.
const generic = () => new HttpError(404, 'We could not find an application that can accept new payment details with those details.')

async function find(ref: string, email: string) {
  const sub = await prisma.formSubmission.findUnique({
    where: { referenceNumber: ref.trim().toUpperCase() },
    include: { paymentSubmissions: { orderBy: { createdAt: 'desc' }, take: 1 }, program: { include: { paymentMethods: { where: { isActive: true, paymentMethod: { isActive: true } }, orderBy: { displayOrder: 'asc' }, include: { paymentMethod: true } } } } },
  })
  const last = sub?.paymentSubmissions[0]
  if (!sub || sub.applicantEmail.toLowerCase() !== email.trim().toLowerCase() || !sub.program || !last || !['Rejected', 'AdditionalInfoRequired'].includes(last.status)) throw generic()
  return { sub, program: sub.program, last }
}

export const GET = open(async (req: NextRequest) => {
  if (!rateLimit(`resub-get:${clientIp(req)}`, 20, 15 * 60_000).ok) throw new HttpError(429, 'Too many attempts. Please try again later.')
  const ref = req.nextUrl.searchParams.get('ref') ?? '', email = req.nextUrl.searchParams.get('email') ?? ''
  const { sub, program, last } = await find(ref, email)
  return {
    applicantName: sub.applicantName, program: program.title, currency: program.currency, amountDue: amountDue(program), reason: last.rejectionReason,
    methods: program.paymentMethods.map(({ paymentMethod: m }) => ({ id: m.id, name: m.name, accountNumber: m.accountNumber, accountHolder: m.accountHolder, bankName: m.bankName, currency: m.currency, instructions: m.paymentInstructions })),
  }
})

const schema = z.object({
  ref: z.string().max(40), email: z.string().max(254),
  payment: z.object({ methodId: z.string(), amount: z.number().positive().max(1_000_000), currency: z.string().length(3), transactionId: z.string().trim().max(120).default(''), paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), paymentTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(), proof: z.string().optional(), declaration: z.literal(true) }),
})
export const POST = open(async (req: NextRequest) => {
  if (!rateLimit(`resub-post:${clientIp(req)}`, 8, 60 * 60_000).ok) throw new HttpError(429, 'Too many attempts. Please try again later.')
  const body = await parseJson(req, schema, 32_000)
  const { sub, program } = await find(body.ref, body.email)
  const claim = await validateClaim(program, body.payment)
  await prisma.$transaction(async (tx) => {
    const ps = await tx.paymentSubmission.create({ data: { submissionId: sub.id, paymentMethodId: claim.method.id, amount: claim.amount, currency: claim.currency, amountRequired: claim.required, transactionId: claim.transactionId, paymentDate: claim.date, paymentTime: claim.time ?? null, declaration: 'Applicant confirmed the payment declaration (corrected submission)', status: 'AwaitingVerification' } })
    if (claim.proof) await tx.paymentProof.create({ data: { paymentSubmissionId: ps.id, storageKey: claim.proof.key, fileName: claim.proof.name, mimeType: claim.proof.mime, fileSize: claim.proof.size } })
    await tx.paymentVerificationHistory.create({ data: { paymentSubmissionId: ps.id, verifiedBy: null, previousStatus: 'None', newStatus: 'AwaitingVerification', notes: 'Corrected payment claim submitted by applicant. Earlier claims are preserved.' } })
    await tx.notification.create({ data: { userId: null, type: 'payment', title: 'Corrected payment submitted', message: `${sub.applicantName} (${sub.referenceNumber}) submitted corrected payment details.`, link: '/admin/finance' } })
  })
  return { ok: true, message: 'Your corrected payment details were received and are awaiting verification by the AFRIVIA Finance Team.' }
})
