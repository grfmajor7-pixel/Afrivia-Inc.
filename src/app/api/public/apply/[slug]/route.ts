import { NextRequest } from 'next/server'
import { open } from '@/lib/api'
import { HttpError } from '@/lib/rbac'
import { loadApplyContext, toFieldDef, amountDue } from '@/lib/apply'

// Public: returns everything the applicant-facing form needs. Nothing internal (notes, reviewers, ids of other users).
export const GET = open<{ slug: string }>(async (_req: NextRequest, { params }) => {
  const ctx = await loadApplyContext(params.slug)
  if (!ctx) throw new HttpError(404, 'Application form not found')
  const { form, program, closedReason } = ctx
  if (form.status === 'Draft' || form.status === 'Archived') throw new HttpError(404, 'Application form not found')

  return {
    open: !closedReason,
    closedReason,
    form: {
      id: form.id, name: form.name, slug: form.slug, version: form.version, formType: form.formType,
      confirmationMessage: form.confirmationMessage,
      sections: form.sections.map((s) => ({ id: s.id, title: s.title, description: s.description, fields: s.fields.map(toFieldDef) })),
    },
    program: program && {
      title: program.title, slug: program.slug, headline: program.headline, currency: program.currency,
      registrationFee: program.registrationFee, tuitionFee: program.tuitionFee, applicationFee: program.applicationFee,
      registrationCloseDate: program.registrationCloseDate, programCommencementDate: program.programCommencementDate,
      whatsappNumber: program.whatsappNumber, contactEmail: program.contactEmail,
      payment: {
        required: program.paymentRequired,
        requireProof: program.requirePaymentProof,
        amountDue: amountDue(program),
        instructions: program.paymentInstructions,
        methods: program.paymentMethods.map(({ paymentMethod: m }) => ({
          id: m.id, name: m.name, provider: m.provider, accountNumber: m.accountNumber, accountHolder: m.accountHolder,
          bankName: m.bankName, currency: m.currency, instructions: m.paymentInstructions,
          requiresReference: m.requiresReference, requiresProof: m.requiresProof,
        })),
      },
      scheduling: {
        maxDaysPerWeek: program.maxDaysPerWeek, weeklyTrainingHours: program.weeklyTrainingHours, sessionDuration: program.sessionDuration,
        weekdays: program.availabilityOptions.filter((o) => o.optionType === 'weekday').map((o) => ({ id: o.id, label: o.label })),
        timeSlots: program.availabilityOptions.filter((o) => o.optionType === 'time_slot').map((o) => ({ id: o.id, label: o.label })),
      },
    },
  }
})

// ---------------------------------------------------------------------------
// POST: submit an application
// ---------------------------------------------------------------------------
import crypto from 'crypto'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { parseJson, clientIp } from '@/lib/api'
import { rateLimit } from '@/lib/rate-limit'
import { validateAnswers, toCents, FILE_TYPES } from '@/lib/forms/engine'
import { verifyUpload } from '@/lib/uploads'
import { sendEmail, escapeHtml } from '@/lib/email'
import { validateClaim } from '@/lib/payment-claim'

const PAYMENT_PENDING_MESSAGE =
  'Your registration has been received. Your payment proof is awaiting verification by the AFRIVIA Finance Team. Your registration will be confirmed once your payment has been verified.'

const submitSchema = z.object({
  answers: z.record(z.string(), z.unknown()),
  consent: z.literal(true, { error: 'You must accept the privacy notice and declaration' }),
  website: z.string().max(0).optional(), // honeypot: real users leave this empty
  payment: z
    .object({
      methodId: z.string().min(1),
      amount: z.number().positive().max(1_000_000),
      currency: z.string().length(3),
      transactionId: z.string().trim().max(120).optional().default(''),
      paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      paymentTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
      proof: z.string().optional(),
      declaration: z.literal(true, { error: 'You must confirm the payment declaration' }),
    })
    .optional(),
  availability: z.object({ optionIds: z.array(z.string()).max(30) }).optional(),
  utm: z.object({ utmSource: z.string().max(100).optional(), utmMedium: z.string().max(100).optional(), utmCampaign: z.string().max(100).optional() }).optional(),
  eventId: z.string().max(40).optional(),
})

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I
const newReference = () =>
  `AFR-${new Date().getFullYear()}-${Array.from(crypto.randomBytes(8), (b) => REF_ALPHABET[b % REF_ALPHABET.length]).join('')}`

export const POST = open<{ slug: string }>(async (req: NextRequest, { params }) => {
  const ip = clientIp(req)
  if (!rateLimit(`apply:${ip}`, 10, 60 * 60_000).ok) throw new HttpError(429, 'Too many submissions from your network. Please try again later.')

  const body = await parseJson(req, submitSchema, 64_000)
  if (body.website) throw new HttpError(400, 'Submission rejected') // bot

  const ctx = await loadApplyContext(params.slug)
  if (!ctx) throw new HttpError(404, 'Application form not found')
  if (ctx.closedReason) throw new HttpError(409, ctx.closedReason)
  const { form, program, fields } = ctx

  // 1. Form answers (server-side conditional logic + validation)
  const { errors, cleaned } = validateAnswers(fields, body.answers, (v) => {
    try { verifyUpload(String(v)); return true } catch { return false }
  })
  if (Object.keys(errors).length) throw new HttpError(422, 'Please correct the highlighted fields', { fields: errors })

  // image_upload fields must really be images (checked from the signed token, not the filename)
  for (const f of fields.filter((x) => x.type === 'image_upload' && cleaned[x.id])) {
    if (!verifyUpload(String(cleaned[f.id])).mime.startsWith('image/')) throw new HttpError(422, 'Please upload an image', { fields: { [f.id]: 'Please upload an image (JPG, PNG or WEBP)' } })
  }
  const fileTokens = (id: string): string[] => { const v = cleaned[id]; return Array.isArray(v) ? v.map(String) : v ? [String(v)] : [] }

  // Optional event registration through the same engine
  let event: { id: string; registrationCapacity: number | null } | null = null
  if (body.eventId) {
    const ev = await prisma.event.findUnique({ where: { id: body.eventId }, select: { id: true, status: true, registrationRequired: true, registrationCapacity: true, formId: true } })
    if (!ev || ev.status !== 'Published' || !ev.registrationRequired || (ev.formId && ev.formId !== form.id)) throw new HttpError(404, 'Event registration is not available')
    event = { id: ev.id, registrationCapacity: ev.registrationCapacity }
  }

  const bySystemKey = (k: string) => {
    const f = fields.find((x) => x.systemKey === k)
    return f ? (cleaned[f.id] as string | undefined) : undefined
  }
  const applicantName = bySystemKey('applicant_name')
  const applicantEmail = bySystemKey('applicant_email')
  if (!applicantName || !applicantEmail) throw new HttpError(500, 'This form is misconfigured (missing name/email field). Please contact AFRIVIA.')

  // 2. Payment rules (shared with corrected resubmissions; driven entirely by program/payment-method configuration)
  let paymentData: Awaited<ReturnType<typeof validateClaim>> | null = null
  if (program?.paymentRequired) {
    if (!body.payment) throw new HttpError(422, 'Payment details are required for this program', { fields: { payment: 'Payment details are required' } })
    paymentData = await validateClaim(program, body.payment)
  }

  // 3. Availability preferences (limits come from program config, never from the frontend)
  let availabilityIds: string[] = []
  if (program) {
    const opts = program.availabilityOptions
    const weekdayOpts = opts.filter((o) => o.optionType === 'weekday')
    if (weekdayOpts.length || opts.length) {
      const ids = [...new Set(body.availability?.optionIds ?? [])]
      const chosen = ids.map((id) => opts.find((o) => o.id === id))
      if (chosen.some((c) => !c)) throw new HttpError(422, 'Invalid availability selection', { fields: { availability: 'Invalid selection' } })
      const days = chosen.filter((c) => c!.optionType === 'weekday')
      const slots = chosen.filter((c) => c!.optionType === 'time_slot')
      if (weekdayOpts.length && days.length === 0) throw new HttpError(422, 'Select your preferred days', { fields: { availability: 'Select at least one day' } })
      if (days.length > program.maxDaysPerWeek) throw new HttpError(422, `You can select at most ${program.maxDaysPerWeek} day(s) per week`, { fields: { availability: `Select at most ${program.maxDaysPerWeek} days` } })
      if (opts.some((o) => o.optionType === 'time_slot') && slots.length === 0) throw new HttpError(422, 'Select your preferred class time', { fields: { availability: 'Select at least one time' } })
      availabilityIds = ids
    }
  }

  // 4. Persist atomically
  const snapshot = JSON.stringify({ formId: form.id, name: form.name, version: form.version, fields })
  let result: { id: string; referenceNumber: string } | null = null
  for (let attempt = 0; attempt < 5 && !result; attempt++) {
    const referenceNumber = newReference()
    try {
      result = await prisma.$transaction(async (tx) => {
        // Re-check limits inside the transaction to narrow the race window.
        if (form.submissionLimit && (await tx.formSubmission.count({ where: { formId: form.id, status: { not: 'Withdrawn' } } })) >= form.submissionLimit)
          throw new HttpError(409, 'This form has reached its submission limit.')
        if (program?.applicationLimit && (await tx.formSubmission.count({ where: { programId: program.id, status: { not: 'Withdrawn' } } })) >= program.applicationLimit)
          throw new HttpError(409, 'This program has reached its application limit.')

        const sub = await tx.formSubmission.create({
          data: {
            formId: form.id, programId: program?.id ?? null, referenceNumber, formVersion: form.version, formSnapshot: snapshot,
            answersJson: JSON.stringify(cleaned), consentAcceptedAt: new Date(), eventId: event?.id ?? null,
            utmSource: body.utm?.utmSource ?? null, utmMedium: body.utm?.utmMedium ?? null, utmCampaign: body.utm?.utmCampaign ?? null,
            applicantName, applicantEmail, applicantPhone: bySystemKey('applicant_phone') ?? null,
            ipAddress: ip, userAgent: req.headers.get('user-agent')?.slice(0, 300) ?? null, status: 'Submitted',
          },
        })
        await tx.applicationStatusHistory.create({ data: { submissionId: sub.id, status: 'Submitted', notes: 'Submitted by applicant' } })

        // Uploaded files referenced by `file` fields become application documents.
        for (const f of fields.filter((x) => FILE_TYPES.includes(x.type) && cleaned[x.id])) {
          for (const token of fileTokens(f.id)) {
            const u = verifyUpload(token)
            await tx.applicationDocument.create({ data: { submissionId: sub.id, documentType: f.label.slice(0, 80), fileName: u.name, fileUrl: u.key, fileSize: u.size, mimeType: u.mime } })
          }
        }
        if (event) {
          if (event.registrationCapacity && (await tx.eventRegistration.count({ where: { eventId: event.id } })) >= event.registrationCapacity) throw new HttpError(409, 'This event is full.')
          await tx.eventRegistration.create({ data: { eventId: event.id, formSubmissionId: sub.id, name: applicantName, email: applicantEmail, phone: bySystemKey('applicant_phone') ?? null } })
        }

        if (paymentData) {
          const ps = await tx.paymentSubmission.create({
            data: {
              submissionId: sub.id, paymentMethodId: paymentData.method.id, amount: paymentData.amount, currency: paymentData.currency,
              amountRequired: paymentData.required, transactionId: paymentData.transactionId, paymentDate: paymentData.date,
              paymentTime: paymentData.time ?? null, declaration: 'Applicant confirmed the payment declaration', status: 'AwaitingVerification',
            },
          })
          if (paymentData.proof) await tx.paymentProof.create({ data: { paymentSubmissionId: ps.id, storageKey: paymentData.proof.key, fileName: paymentData.proof.name, mimeType: paymentData.proof.mime, fileSize: paymentData.proof.size } })
          await tx.paymentVerificationHistory.create({ data: { paymentSubmissionId: ps.id, verifiedBy: null, previousStatus: 'None', newStatus: 'AwaitingVerification', notes: 'Payment claim submitted by applicant. Not yet verified.' } })
        }

        if (availabilityIds.length)
          await tx.applicantAvailability.createMany({ data: availabilityIds.map((optionId) => ({ submissionId: sub.id, programId: program!.id, availabilityOptionId: optionId })) })

        await tx.notification.create({ data: { userId: null, type: 'application', title: 'New application', message: `${applicantName} applied to ${program?.title ?? form.name} (${referenceNumber}).`, link: `/admin/applications/${sub.id}` } })
        return { id: sub.id, referenceNumber }
      })
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') continue // reference collision: retry
      throw e
    }
  }
  if (!result) throw new HttpError(500, 'Could not generate a reference number. Please try again.')

  // 5. Optional confirmation email (never blocks the response; never claims delivery)
  const message = program?.paymentRequired ? PAYMENT_PENDING_MESSAGE : (program?.confirmationMessage || form.confirmationMessage)
  if (program?.autoEmailNotifications) {
    void sendEmail({
      to: applicantEmail,
      subject: `We received your application (${result.referenceNumber})`,
      html: `<p>Hello ${escapeHtml(applicantName)},</p><p>${escapeHtml(message)}</p><p>Your reference number: <strong>${result.referenceNumber}</strong></p><p>AFRIVIA INC.</p>`,
    })
  }

  return { referenceNumber: result.referenceNumber, message, paymentPending: !!paymentData }
})
