import { prisma } from '@/lib/prisma'
import { sendEmail, escapeHtml, isEmailConfigured } from '@/lib/email'

export const TEMPLATE_DEFAULTS: Record<string, { subject: string; body: string; label: string }> = {
  'application.received': { label: 'Application received', subject: 'We received your application ({{reference}})', body: 'Hello {{name}},\n\nWe have received your application to {{program}}. Your reference number is {{reference}}.\n\nAFRIVIA INC.' },
  'application.under_review': { label: 'Application under review', subject: 'Your application is under review ({{reference}})', body: 'Hello {{name}},\n\nYour application ({{reference}}) to {{program}} is now under review. We will contact you when there is an update.\n\nAFRIVIA INC.' },
  'application.shortlisted': { label: 'Application shortlisted', subject: 'Update on your application ({{reference}})', body: 'Hello {{name}},\n\nYour application ({{reference}}) to {{program}} has been shortlisted. We will contact you with the next steps.\n\nAFRIVIA INC.' },
  'application.accepted': { label: 'Application accepted', subject: 'Your application was accepted ({{reference}})', body: 'Hello {{name}},\n\nWe are pleased to tell you that your application ({{reference}}) to {{program}} has been accepted. We will share further details, including class schedules where applicable.\n\nAFRIVIA INC.' },
  'application.rejected': { label: 'Application not successful', subject: 'Update on your application ({{reference}})', body: 'Hello {{name}},\n\nThank you for applying to {{program}}. Unfortunately we are unable to offer you a place at this time (reference {{reference}}).\n\nAFRIVIA INC.' },
  'application.waitlisted': { label: 'Application waitlisted', subject: 'You are on the waiting list ({{reference}})', body: 'Hello {{name}},\n\nYour application ({{reference}}) to {{program}} has been placed on the waiting list. We will contact you if a place becomes available.\n\nAFRIVIA INC.' },
  'application.info_required': { label: 'Additional information required', subject: 'We need more information ({{reference}})', body: 'Hello {{name}},\n\nWe need some more information about your application ({{reference}}): {{reason}}\n\nPlease reply to this message or contact us on WhatsApp.\n\nAFRIVIA INC.' },
  'payment.verified': { label: 'Payment verified', subject: 'Payment verified ({{reference}})', body: 'Hello {{name}},\n\nYour payment for {{program}} has been verified. Your receipt will be shared with you by the AFRIVIA Finance Team.\n\nAFRIVIA INC.' },
  'payment.rejected': { label: 'Payment rejected', subject: 'Your payment could not be verified ({{reference}})', body: 'Hello {{name}},\n\nWe could not verify your payment for {{program}}. Reason: {{reason}}\n\nYou can submit corrected payment details here: {{link}}\n\nAFRIVIA INC.' },
  'payment.info_required': { label: 'Payment: more information required', subject: 'More information needed for your payment ({{reference}})', body: 'Hello {{name}},\n\nTo verify your payment for {{program}} we need: {{reason}}\n\nSubmit the details here: {{link}}\n\nAFRIVIA INC.' },
}
export const STATUS_TEMPLATE: Record<string, string> = { UnderReview: 'application.under_review', Shortlisted: 'application.shortlisted', Accepted: 'application.accepted', Rejected: 'application.rejected', Waitlisted: 'application.waitlisted' }

const fill = (s: string, vars: Record<string, string>, esc: boolean) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => (esc ? escapeHtml(vars[k] ?? '') : vars[k] ?? ''))

export type NotifyResult = 'sent' | 'skipped_no_provider' | 'off' | 'failed'

/** Emails the applicant if (a) the program enabled automatic emails and (b) an SMTP provider is configured. Never claims delivery otherwise. */
export async function notifyApplicant(opts: { programAutoEmail: boolean; to: string; template: string; vars: Record<string, string> }): Promise<NotifyResult> {
  if (!opts.programAutoEmail) return 'off'
  if (!isEmailConfigured()) return 'skipped_no_provider'
  const custom = await prisma.emailTemplate.findUnique({ where: { name: opts.template } }).catch(() => null)
  const def = TEMPLATE_DEFAULTS[opts.template]
  if (!def) return 'off'
  if (custom && !custom.isActive) return 'off'
  const subject = fill(custom?.subject ?? def.subject, opts.vars, false)
  const text = fill(custom?.textContent || custom?.htmlContent || def.body, opts.vars, false)
  const html = `<div style="white-space:pre-line;font-family:sans-serif">${fill(custom?.htmlContent || def.body, opts.vars, true)}</div>`
  const r = await sendEmail({ to: opts.to, subject, html, text })
  return r.sent ? 'sent' : 'failed'
}
