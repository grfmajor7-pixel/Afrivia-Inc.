import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const permissions = await prisma.permission.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }]
    })

    return NextResponse.json({ permissions })
  } catch (error) {
    console.error('Permissions fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { identifier, name, description, category } = body

    const permission = await prisma.permission.create({
      data: {
        identifier,
        name,
        description,
        category
      }
    })

    return NextResponse.json({ permission }, { status: 201 })
  } catch (error) {
    console.error('Permission creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
