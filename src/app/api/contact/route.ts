import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, category, subject, message } = body

    const enquiry = await prisma.contactEnquiry.create({
      data: {
        name,
        email,
        phone,
        category,
        subject,
        message,
        status: 'New'
      }
    })

    return NextResponse.json({ enquiry }, { status: 201 })
  } catch (error) {
    console.error('Contact enquiry error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  try {
    const enquiries = await prisma.contactEnquiry.findMany({
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ enquiries })
  } catch (error) {
    console.error('Enquiries fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
