import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const rows = await prisma.siteSettings.findMany({ where: { key: { in: ['siteName', 'siteTagline', 'contactEmail', 'whatsappNumber', 'location'] } } })
  return NextResponse.json({ settings: Object.fromEntries(rows.map(r => [r.key, r.value])) })
}
