import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const rows = await prisma.siteSettings.findMany({ where: { key: { in: ['siteName', 'siteTagline', 'contactEmail', 'whatsappNumber', 'location'] } } })
    return NextResponse.json({ settings: Object.fromEntries(rows.map(r => [r.key, r.value])) })
  } catch (error) {
    console.error('Public settings error:', error)
    // Return default settings if table doesn't exist or query fails
    return NextResponse.json({
      settings: {
        siteName: 'AFRIVIA INC.',
        siteTagline: 'Building Africa\'s Future',
        contactEmail: 'info@afrivia.com',
        whatsappNumber: '+231000000000',
        location: 'Monrovia, Liberia'
      }
    })
  }
}
