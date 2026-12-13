import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  try {
    const { searchParams } = new URL(request.url)
    const programId = searchParams.get('programId')

    const where: any = {}
    if (programId) where.programId = programId

    const settings = await prisma.programSchedulingSettings.findMany({
      where,
      include: {
        program: true
      }
    })

    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Scheduling settings fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  try {
    const body = await request.json()
    const {
      programId,
      maxDaysPerWeek,
      weeklyTrainingHours,
      sessionDuration,
      numberOfSessions,
      maxClassCapacity,
      availableWeekdays,
      availableTimeRanges,
      preferredClassShifts,
      schedulingNotes
    } = body

    const settings = await prisma.programSchedulingSettings.create({
      data: {
        programId,
        maxDaysPerWeek: Number(maxDaysPerWeek),
        weeklyTrainingHours: Number(weeklyTrainingHours),
        sessionDuration: Number(sessionDuration),
        numberOfSessions: Number(numberOfSessions),
        maxClassCapacity: Number(maxClassCapacity),
        availableWeekdays: typeof availableWeekdays === 'string' ? availableWeekdays : JSON.stringify(availableWeekdays),
        availableTimeRanges: typeof availableTimeRanges === 'string' ? availableTimeRanges : JSON.stringify(availableTimeRanges),
        preferredClassShifts: typeof preferredClassShifts === 'string' ? preferredClassShifts : JSON.stringify(preferredClassShifts ?? []),
        schedulingNotes
      }
    })

    return NextResponse.json({ settings }, { status: 201 })
  } catch (error) {
    console.error('Scheduling settings creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
