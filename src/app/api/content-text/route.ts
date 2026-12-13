import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'
import { actor, audit } from '@/lib/admin'
import { loadContent } from '@/lib/content'
import fields from '@/lib/content-fields.json'

export async function GET() {
  const denied = await deny('content.view')
  if (denied) return denied
  return NextResponse.json({ content: await loadContent() })
}

export async function PUT(request: NextRequest) {
  const denied = await deny('content.edit')
  if (denied) return denied
  const body: Record<string, unknown> = await request.json()
  const current = await loadContent()
  const changed = fields.filter(f => typeof body[f.key] === 'string' && body[f.key] !== current[f.key])
  await prisma.$transaction(changed.map(f => {
    const key = 'content:' + f.key
    const value = String(body[f.key]).trim()
    // An empty box restores the original text
    return value
      ? prisma.siteSettings.upsert({ where: { key }, update: { value }, create: { key, value, category: 'content' } })
      : prisma.siteSettings.deleteMany({ where: { key } })
  }))
  if (changed.length) await audit((await actor()).id, 'update', 'Content', 'site', { keys: changed.map(f => f.key) })
  return NextResponse.json({ content: await loadContent() })
}
