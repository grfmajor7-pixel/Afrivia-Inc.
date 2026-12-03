import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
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
  try {
    const body = await request.json()
    const {
      title,
      slug,
      headline,
      programType,
      categoryId,
      shortDescription,
      fullDescription,
      objectives,
      targetAudience,
      eligibilityRequirements,
      benefits,
      duration,
      location,
      deliveryMethod,
      tuitionFee,
      registrationFee,
      currency,
      registrationOpenDate,
      registrationCloseDate,
      programCommencementDate,
      applicationEnabled,
      requiredDocuments,
      confirmationMessage,
      autoEmailNotifications,
      maxDaysPerWeek,
      weeklyTrainingHours,
      availableWeekdays,
      availableTimeRanges,
      status,
      isFeatured,
      createdBy
    } = body

    const program = await prisma.program.create({
      data: {
        title,
        slug,
        headline,
        programType,
        categoryId,
        shortDescription,
        fullDescription,
        objectives: typeof objectives === 'string' ? objectives : JSON.stringify(objectives),
        targetAudience,
        eligibilityRequirements,
        benefits: typeof benefits === 'string' ? benefits : JSON.stringify(benefits),
        duration,
        location,
        deliveryMethod,
        tuitionFee: tuitionFee ? Number(tuitionFee) : null,
        registrationFee: registrationFee ? Number(registrationFee) : null,
        currency,
        registrationOpenDate: registrationOpenDate ? new Date(registrationOpenDate) : null,
        registrationCloseDate: registrationCloseDate ? new Date(registrationCloseDate) : null,
        programCommencementDate: programCommencementDate ? new Date(programCommencementDate) : null,
        applicationEnabled,
        requiredDocuments: typeof requiredDocuments === 'string' ? requiredDocuments : JSON.stringify(requiredDocuments),
        confirmationMessage,
        autoEmailNotifications,
        maxDaysPerWeek: maxDaysPerWeek ? Number(maxDaysPerWeek) : 0,
        weeklyTrainingHours: weeklyTrainingHours ? Number(weeklyTrainingHours) : 0,
        availableWeekdays: typeof availableWeekdays === 'string' ? availableWeekdays : JSON.stringify(availableWeekdays),
        availableTimeRanges: typeof availableTimeRanges === 'string' ? availableTimeRanges : JSON.stringify(availableTimeRanges),
        status,
        isFeatured,
        createdBy
      }
    })

    return NextResponse.json({ program }, { status: 201 })
  } catch (error) {
    console.error('Program creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
