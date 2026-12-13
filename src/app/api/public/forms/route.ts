import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('slug') ?? ''
  const program = await prisma.program.findFirst({ where: { slug, status: 'Published' }, include: { forms: { take: 1, include: { sections: { include: { fields: { orderBy: { displayOrder: 'asc' } } } } } } } })
  const fields = program?.forms[0]?.sections.flatMap(s => s.fields) ?? []
  return NextResponse.json({ fields: fields.map(f => ({ label: f.label, type: f.fieldType, required: f.isRequired })) })
}
