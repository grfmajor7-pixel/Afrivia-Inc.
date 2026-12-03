import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const settings = await prisma.siteSettings.findFirst()
    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Settings fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { siteName, siteTagline, siteDescription, contactEmail, contactPhone, whatsappNumber, location } = body

    const settings = await prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: { siteName, siteTagline, siteDescription, contactEmail, contactPhone, whatsappNumber, location },
      create: {
        id: 'default',
        siteName,
        siteTagline,
        siteDescription,
        contactEmail,
        contactPhone,
        whatsappNumber,
        location
      }
    })

    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Settings update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
