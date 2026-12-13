import { actor, audit } from '@/lib/admin'
import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const SETTING_KEYS = [
  'siteName',
  'siteTagline',
  'siteDescription',
  'contactEmail',
  'contactPhone',
  'whatsappNumber',
  'location',
  'applicationsOpen'
] as const

export async function GET() {
  const denied = await deny()
  if (denied) return denied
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
  const denied = await deny('superadmin-only')
  if (denied) return denied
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

    await audit((await actor()).id, 'update', 'Settings', 'site', body)
    const rows = await prisma.siteSettings.findMany()
    const settings: Record<string, string> = {}
    for (const row of rows) settings[row.key] = row.value
    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Settings update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
