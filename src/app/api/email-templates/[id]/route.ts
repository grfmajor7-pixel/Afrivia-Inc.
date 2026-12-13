import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'
import { sendTemplate } from '@/lib/templates'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: Ctx) {
  const denied = await deny()
  if (denied) return denied
  const b = await request.json()
  try {
    await prisma.emailTemplate.update({ where: { id: (await params).id }, data: { name: b.name, subject: b.subject, htmlContent: b.htmlContent, isActive: !!b.isActive } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Could not save. Is the name already used?' }, { status: 409 })
  }
}

export async function DELETE(_: NextRequest, { params }: Ctx) {
  const denied = await deny()
  if (denied) return denied
  await prisma.emailTemplate.delete({ where: { id: (await params).id } })
  return NextResponse.json({ ok: true })
}

// Test send
export async function POST(request: NextRequest, { params }: Ctx) {
  const denied = await deny()
  if (denied) return denied
  const { to } = await request.json()
  const t = await prisma.emailTemplate.findUnique({ where: { id: (await params).id } })
  if (!t || !to) return NextResponse.json({ error: 'Template and recipient are required' }, { status: 400 })
  const r = await sendTemplate(t.name, String(to), { applicantName: 'Test Applicant', programName: 'Test Program', applicationReference: 'TEST-001', status: 'Accepted', paymentReference: 'TEST-TXN', paymentAmount: '100 USD' }, true)
  return r.success ? NextResponse.json({ ok: true }) : NextResponse.json({ error: r.error }, { status: 502 })
}
