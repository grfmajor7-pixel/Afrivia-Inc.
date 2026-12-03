import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const SETTING_KEYS = [
  'siteName',
  'siteTagline',
  'siteDescription',
  'contactEmail',
  'contactPhone',
  'whatsappNumber',
  'location'
] as const

export async function GET() {
  try {
    const rows = await prisma.siteSettings.findMany()
    const settings: Record<string, string> = {}
    for (const row of rows) settings[row.key] = row.value
    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Settings fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()

    await prisma.$transaction(
      SETTING_KEYS.filter((key) => body[key] !== undefined).map((key) =>
        prisma.siteSettings.upsert({
          where: { key },
          update: { value: String(body[key] ?? '') },
          create: { key, value: String(body[key] ?? ''), category: 'general' }
        })
      )
    )

    const rows = await prisma.siteSettings.findMany()
    const settings: Record<string, string> = {}
    for (const row of rows) settings[row.key] = row.value
    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Settings update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
