import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'
import { actor, audit } from '@/lib/admin'
import { TYPES, TypeName } from '@/lib/content-types'

async function handle(request: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params
  if (!Object.hasOwn(TYPES, type)) return NextResponse.json({ error: 'Unknown type' }, { status: 404 })
  const t = TYPES[type as TypeName]
  const method = request.method
  const verb = { GET: 'view', POST: 'create', PATCH: 'edit', DELETE: 'delete' }[method]
  const denied = await deny(`${t.perm}.${verb}`)
  if (denied) return denied
  const db = prisma as any
  const id = request.nextUrl.searchParams.get('id')
  try {
    if (method === 'GET') return NextResponse.json({ items: await db[t.model].findMany({ include: t.category ? { category: true } : undefined, orderBy: { createdAt: 'desc' } }) })
    if ((method === 'PATCH' || method === 'DELETE') && !id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    const me = await actor()
    if (method === 'DELETE') {
      await db[t.model].delete({ where: { id } })
    } else {
      const b = await request.json()
      const data: Record<string, unknown> = {}
      for (const f of t.fields) {
        const v = String(b[f] ?? '').trim()
        if (!v && f !== 'venue' && f !== 'slug') return NextResponse.json({ error: `${f} is required` }, { status: 400 })
        data[f] = f.endsWith('Date') ? new Date(v) : v
      }
      data.slug = String(data.slug || data[t.key]).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      data.status = ['Draft', 'Published', 'Archived'].includes(b.status) ? b.status : 'Draft'
      if (t.category) {
        const name = String(b.categoryName ?? '').trim()
        if (!name) return NextResponse.json({ error: 'Category is required' }, { status: 400 })
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        data.categoryId = (await db[t.category].upsert({ where: { name }, update: {}, create: { name, slug } })).id
      }
      if (method === 'POST') {
        data.createdBy = me.id
        if (type === 'news') data.tags = '[]'
      }
      const saved = method === 'POST' ? await db[t.model].create({ data }) : await db[t.model].update({ where: { id }, data })
      await audit(me.id, method === 'POST' ? 'create' : 'update', t.model, saved.id, { status: data.status })
      return NextResponse.json({ ok: true })
    }
    await audit(me.id, 'delete', t.model, id!, {})
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error(`${type} error:`, error)
    return NextResponse.json({ error: 'Could not complete. The slug may be in use, or other records depend on this one.' }, { status: 409 })
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE }
