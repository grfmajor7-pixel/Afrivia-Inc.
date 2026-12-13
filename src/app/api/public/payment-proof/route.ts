import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { uploadFileToS3 } from '@/lib/s3'

export async function GET() {
  const methods: any[] = await prisma.paymentMethod.findMany()
  return NextResponse.json({ methods: methods.filter(m => m.isActive !== false).map(m => ({ id: m.id, name: m.name })) })
}

export async function POST(request: NextRequest) {
  const fail = (error: string) => NextResponse.json({ error }, { status: 400 })
  try {
    const f = await request.formData()
    const s = (k: string) => String(f.get(k) ?? '').trim()
    const file = f.get('file')
    const ext = file instanceof File ? ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'application/pdf': 'pdf' } as Record<string, string>)[file.type] : undefined
    if (!(file instanceof File) || !ext || file.size > 5_000_000) return fail('Attach a PNG, JPG or PDF under 5 MB')
    const amount = Number(s('amount'))
    if (!(amount > 0) || !s('transactionId') || !s('paymentDate') || !s('paymentMethodId')) return fail('Fill in every field')
    const sub = await prisma.formSubmission.findFirst({ where: { referenceNumber: s('referenceNumber'), applicantEmail: s('email') }, include: { program: true, paymentSubmission: true } })
    if (!sub) return fail('No application matches that reference and email')
    // One proof each; only a rejected one can be replaced
    if (sub.paymentSubmission && sub.paymentSubmission.status !== 'Rejected') return fail('A payment proof has already been received')
    const key = `payment-proofs/${crypto.randomUUID()}.${ext}`
    await uploadFileToS3(key, Buffer.from(await file.arrayBuffer()), file.type)
    const data = { paymentMethodId: s('paymentMethodId'), amount, currency: sub.program?.currency ?? 'USD', transactionId: s('transactionId'), paymentDate: new Date(s('paymentDate')), proofUrl: '/api/files/' + key, declaration: 'Submitted by applicant', status: 'Awaiting Verification', verifiedBy: null, rejectionReason: null }
    await prisma.paymentSubmission.upsert({ where: { submissionId: sub.id }, update: data, create: { ...data, submissionId: sub.id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Payment proof error:', error)
    return NextResponse.json({ error: 'Could not upload. Please try again.' }, { status: 500 })
  }
}
