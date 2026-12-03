import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const forms = await prisma.form.findMany({
      include: {
        program: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ forms })
  } catch (error) {
    console.error('Forms fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      slug,
      formType,
      programId,
      description,
      submissionLimit,
      status,
      confirmationMessage,
      allowGuestSubmissions,
      fields,
      createdBy
    } = body

    const form = await prisma.form.create({
      data: {
        name,
        slug,
        formType,
        programId,
        description,
        submissionLimit: submissionLimit ? Number(submissionLimit) : null,
        status,
        confirmationMessage,
        allowGuestSubmissions,
        fields: typeof fields === 'string' ? fields : JSON.stringify(fields),
        createdBy
      }
    })

    return NextResponse.json({ form }, { status: 201 })
  } catch (error) {
    console.error('Form creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
