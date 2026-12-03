import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: any = {}
    if (status) where.status = status

    const events = await prisma.event.findMany({
      where,
      include: {
        program: true
      },
      orderBy: { startDate: 'asc' }
    })

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Events fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      title,
      slug,
      description,
      venue,
      onlineMeetingLink,
      startDate,
      endDate,
      registrationCapacity,
      status,
      programId,
      featuredImage,
      createdBy
    } = body

    const event = await prisma.event.create({
      data: {
        title,
        slug,
        description,
        venue,
        onlineMeetingLink,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        registrationCapacity: registrationCapacity ? Number(registrationCapacity) : null,
        status,
        programId,
        featuredImage,
        createdBy
      }
    })

    return NextResponse.json({ event }, { status: 201 })
  } catch (error) {
    console.error('Event creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
