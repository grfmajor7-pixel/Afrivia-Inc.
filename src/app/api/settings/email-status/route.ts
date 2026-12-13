import { NextResponse } from 'next/server'
import { deny } from '@/lib/guard'

// Reports only whether each setting exists, never its value
export async function GET() {
  const denied = await deny()
  if (denied) return denied
  return NextResponse.json({ missing: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'].filter(k => !process.env[k]) })
}
