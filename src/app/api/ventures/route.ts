import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

export const ventureSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(200),
  industry: z.string().min(1).max(200).optional(),
  shortDescription: z.string().min(1).max(500).optional(),
  fullDescription: z.string().optional(),
  websiteUrl: z.string().url().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  isFeatured: z.boolean().optional(),
  categoryId: z.string().optional(),
  createdBy: z.string().optional()
})

export async function GET(request: NextRequest) {
  const denied = await deny('ventures.view')
  if (denied) return denied
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const category = searchParams.get('category')

    const where: any = {}
    if (status) where.status = status
    if (category) where.categoryId = category

    const ventures = await prisma.venture.findMany({
      where,
      include: {
        category: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ ventures })
  } catch (error) {
    console.error('Ventures fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny('ventures.create')
  if (denied) return denied
  try {
    const body = await request.json()
    const {
      name,
      slug,
      industry,
      shortDescription,
      fullDescription,
      websiteUrl,
      status,
      isFeatured,
      categoryId,
      createdBy
    } = body

    const venture = await prisma.venture.create({
      data: {
        name,
        slug,
        industry,
        shortDescription,
        fullDescription,
        websiteUrl,
        status,
        isFeatured,
        categoryId,
        createdBy
      }
    })

    return NextResponse.json({ venture }, { status: 201 })
  } catch (error) {
    console.error('Venture creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
