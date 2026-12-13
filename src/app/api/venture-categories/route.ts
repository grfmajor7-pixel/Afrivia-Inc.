import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const denied = await deny()
  if (denied) return denied
  try {
    const categories = await prisma.ventureCategory.findMany({
      orderBy: { displayOrder: 'asc' }
    })

    return NextResponse.json({ categories })
  } catch (error) {
    console.error('Venture categories fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  try {
    const body = await request.json()
    const { name, slug, description, displayOrder } = body

    const category = await prisma.ventureCategory.create({
      data: {
        name,
        slug,
        description,
        displayOrder: displayOrder ? Number(displayOrder) : 0
      }
    })

    return NextResponse.json({ category }, { status: 201 })
  } catch (error) {
    console.error('Venture category creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
