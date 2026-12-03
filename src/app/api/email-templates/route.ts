import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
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
  try {
    const body = await request.json()
    const { name, subject, category, content, variables } = body

    const template = await prisma.emailTemplate.create({
      data: {
        name,
        subject,
        category,
        content,
        variables: typeof variables === 'string' ? variables : JSON.stringify(variables)
      }
    })

    return NextResponse.json({ template }, { status: 201 })
  } catch (error) {
    console.error('Email template creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
