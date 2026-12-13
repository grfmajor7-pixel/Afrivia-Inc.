import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const denied = await deny('events.view')
  if (denied) return denied
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: any = {}
    if (status) where.status = status

    const events = await prisma.event.findMany({
      where,
      orderBy: { startDate: 'asc' }
    })

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Events fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny('events.create')
  if (denied) return denied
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
      coverImage,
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
        endDate: new Date(endDate ?? startDate),
        registrationCapacity: registrationCapacity ? Number(registrationCapacity) : null,
        status,
        programId,
        coverImage: coverImage ?? featuredImage,
        createdBy
      }
    })

    return NextResponse.json({ event }, { status: 201 })
  } catch (error) {
    console.error('Event creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
