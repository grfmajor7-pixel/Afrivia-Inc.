import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const denied = await deny('news.view')
  if (denied) return denied
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const category = searchParams.get('category')

    const where: any = {}
    if (status) where.status = status
    if (category) where.categoryId = category

    const articles = await prisma.article.findMany({
      where,
      include: {
        category: true
      },
      orderBy: { publishedAt: 'desc' }
    })

    return NextResponse.json({ articles })
  } catch (error) {
    console.error('Articles fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny('news.create')
  if (denied) return denied
  try {
    const body = await request.json()
    const {
      title,
      slug,
      content,
      summary,
      categoryId,
      featuredImage,
      status,
      publishedAt,
      author,
      tags,
      createdBy
    } = body

    const article = await prisma.article.create({
      data: {
        title,
        slug,
        content,
        summary,
        categoryId,
        featuredImage,
        status,
        publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
        author,
        tags: typeof tags === 'string' ? tags : JSON.stringify(tags ?? []),
        createdBy
      }
    })

    return NextResponse.json({ article }, { status: 201 })
  } catch (error) {
    console.error('Article creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
