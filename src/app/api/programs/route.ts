import { audit } from '@/lib/admin'
import { ensureForm } from '@/lib/ensure-form'
import { auth } from '@/lib/auth'
import { programInput } from '@/lib/program-input'
import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const denied = await deny('programs.view')
  if (denied) return denied
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const category = searchParams.get('category')

    const where: any = {}
    if (status) where.status = status
    if (category) where.categoryId = category

    const programs = await prisma.program.findMany({
      where,
      include: {
        category: true,
        forms: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ programs })
  } catch (error) {
    console.error('Programs fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny('programs.create')
  if (denied) return denied
  const data = programInput(await request.json())
  if (!data) return NextResponse.json({ error: 'Fill in every field' }, { status: 400 })
  try {
    const createdBy = (await auth())!.user.id
    const program = await prisma.program.create({ data: { ...data, createdBy, requiredDocuments: '[]', availableWeekdays: '[]', availableTimeRanges: '[]' } })
    await ensureForm(program, createdBy)
    await audit(createdBy, 'create', 'Program', program.id, { status: program.status })
    return NextResponse.json({ program }, { status: 201 })
  } catch (error) {
    console.error('Program creation error:', error)
    return NextResponse.json({ error: 'Could not save. Is the slug already used?' }, { status: 409 })
  }
}
