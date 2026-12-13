import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'

type Ctx = { params: Promise<{ id: string }> }
const include = { sections: { orderBy: { displayOrder: 'asc' as const }, include: { fields: { orderBy: { displayOrder: 'asc' as const } } } } }

export async function GET(_: NextRequest, { params }: Ctx) {
  const denied = await deny()
  if (denied) return denied
  const form = await prisma.form.findUnique({ where: { id: (await params).id }, include })
  if (!form) return NextResponse.json({ error: 'Form not found' }, { status: 404 })
  return NextResponse.json({ form })
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const denied = await deny()
  if (denied) return denied
  const { fields } = await request.json()
  if (!Array.isArray(fields) || fields.some(f => !String(f.label ?? '').trim())) return NextResponse.json({ error: 'Every question needs a label' }, { status: 400 })
  try {
    await prisma.form.update({ where: { id: (await params).id }, data: { sections: { deleteMany: {}, create: [{ title: 'Questions', fields: { create: fields.map((f, i) => ({ label: String(f.label).trim(), fieldType: f.fieldType, isRequired: !!f.isRequired, displayOrder: i })) } }] } } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Could not save. Existing answers may depend on these questions.' }, { status: 409 })
  }
}
