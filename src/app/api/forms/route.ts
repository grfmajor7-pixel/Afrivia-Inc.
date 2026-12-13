import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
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
  const denied = await deny()
  if (denied) return denied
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

    let parsedFields: any[] = []
    if (Array.isArray(fields)) parsedFields = fields
    else if (typeof fields === 'string') {
      try { parsedFields = JSON.parse(fields) } catch { parsedFields = [] }
    }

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
        createdBy,
        ...(parsedFields.length > 0
          ? {
              sections: {
                create: {
                  title: 'Main',
                  displayOrder: 0,
                  fields: {
                    create: parsedFields.map((f: any, index: number) => ({
                      fieldType: f.fieldType ?? f.type ?? 'text',
                      label: f.label ?? `Field ${index + 1}`,
                      description: f.description,
                      placeholder: f.placeholder,
                      isRequired: Boolean(f.isRequired ?? f.required),
                      displayOrder: index,
                      options: f.options ? (typeof f.options === 'string' ? f.options : JSON.stringify(f.options)) : null
                    }))
                  }
                }
              }
            }
          : {})
      }
    })

    return NextResponse.json({ form }, { status: 201 })
  } catch (error) {
    console.error('Form creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
