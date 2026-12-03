import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const program = searchParams.get('program')

    const where: any = {}
    if (status) where.status = status
    if (program) where.programId = program

    const applications = await prisma.formSubmission.findMany({
      where,
      include: {
        form: true,
        program: true,
        applicantAvailability: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ applications })
  } catch (error) {
    console.error('Applications fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      formId,
      applicantName,
      applicantEmail,
      applicantPhone,
      answers,
      preferredDays
    } = body

    // Generate reference number
    const referenceNumber = `AFR-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 11).toUpperCase()}`

    const form = await prisma.form.findUnique({ where: { id: formId } })
    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 })
    }

    // `answers` may be a JSON string or an object/array keyed by form field id
    let parsedAnswers: Record<string, unknown> = {}
    if (typeof answers === 'string') {
      try { parsedAnswers = JSON.parse(answers) } catch { parsedAnswers = {} }
    } else if (Array.isArray(answers)) {
      for (const a of answers) {
        if (a?.fieldId) parsedAnswers[a.fieldId] = a.answer
      }
    } else if (answers && typeof answers === 'object') {
      parsedAnswers = answers
    }

    const validFields = await prisma.formField.findMany({
      where: { id: { in: Object.keys(parsedAnswers) } },
      select: { id: true }
    })

    const submission = await prisma.formSubmission.create({
      data: {
        formId,
        programId: form.programId,
        referenceNumber,
        applicantName,
        applicantEmail,
        applicantPhone,
        status: 'Submitted',
        answers: {
          create: validFields.map(({ id: fieldId }) => {
            const value = parsedAnswers[fieldId]
            return {
              fieldId,
              answer: typeof value === 'string' ? value : JSON.stringify(value)
            }
          })
        }
      }
    })

    // Create availability record if provided
    // `preferredDays` is a list of AvailabilityOption ids for the program
    if (form.programId && Array.isArray(preferredDays) && preferredDays.length > 0) {
      await prisma.applicantAvailability.createMany({
        data: preferredDays.map((availabilityOptionId: string) => ({
          submissionId: submission.id,
          programId: form.programId as string,
          availabilityOptionId
        })),
        skipDuplicates: true
      })
    }

    return NextResponse.json({ submission, referenceNumber }, { status: 201 })
  } catch (error) {
    console.error('Application submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
