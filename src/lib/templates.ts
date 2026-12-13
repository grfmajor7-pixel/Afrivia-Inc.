import { prisma } from '@/lib/prisma'
import { sendEmail } from '@/lib/email'

export const EVENTS = ['application_received', 'application_status', 'payment_verified', 'payment_rejected']
const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const fill = (t: string, v: Record<string, string>, f = (s: string) => s) => t.replace(/{{\s*(\w+)\s*}}/g, (_, k) => f(v[k] ?? ''))

// Sends the named template if it exists and is enabled, and records the result.
export async function sendTemplate(name: string, to: string, vars: Record<string, string>, test = false) {
  try {
    const t = await prisma.emailTemplate.findUnique({ where: { name } })
    if (!t || (!t.isActive && !test)) return { success: false, error: 'Template missing or disabled' }
    const r = await sendEmail({ to, subject: fill(t.subject, vars), html: fill(t.htmlContent, vars, esc) })
    const error = r.success ? undefined : String((r.error as Error)?.message ?? r.error)
    await prisma.auditLog.create({ data: { action: r.success ? 'sent' : 'failed', entityType: 'Email', entityId: t.id, changes: JSON.stringify({ to, template: name, test, error }) } })
    return { success: r.success, error }
  } catch (e) {
    console.error('Template email error:', e)
    return { success: false, error: 'Email could not be processed' }
  }
}
