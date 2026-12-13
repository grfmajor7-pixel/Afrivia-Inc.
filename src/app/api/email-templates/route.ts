import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const denied = await deny()
  if (denied) return denied
  try {
    const templates = await prisma.emailTemplate.findMany({
      orderBy: { name: 'asc' }
    })

    return NextResponse.json({ templates })
  } catch (error) {
    console.error('Email templates fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  try {
    const body = await request.json()
    const { name, subject, content, htmlContent, textContent, variables, isActive } = body

    const template = await prisma.emailTemplate.create({
      data: {
        name,
        subject,
        htmlContent: htmlContent ?? content,
        textContent,
        variables: typeof variables === 'string' ? variables : JSON.stringify(variables ?? []),
        isActive: isActive ?? true
      }
    })

    return NextResponse.json({ template }, { status: 201 })
  } catch (error) {
    console.error('Email template creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
