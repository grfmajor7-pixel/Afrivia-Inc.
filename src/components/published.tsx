import Link from 'next/link'
import { prisma } from '@/lib/prisma'

const date = (d: Date) => d.toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
const published = { status: 'Published' }

async function load(type: 'ventures' | 'news' | 'events') {
  if (type === 'ventures') return (await prisma.venture.findMany({ where: { ...published, slug: { not: 'afrivia-healthcare' } }, orderBy: { name: 'asc' } }))
    .map(v => ({ id: v.id, title: v.name, meta: v.industry, text: v.shortDescription, more: v.fullDescription, href: '' }))
  if (type === 'news') return (await prisma.article.findMany({ where: published, orderBy: { createdAt: 'desc' } }))
    .map(a => ({ id: a.id, title: a.title, meta: `${a.author} · ${date(a.createdAt)}`, text: a.summary, more: '', href: '/news/' + a.slug }))
  return (await prisma.event.findMany({ where: published, orderBy: { startDate: 'desc' } }))
    .map(e => ({ id: e.id, title: e.title, meta: [date(e.startDate), e.venue].filter(Boolean).join(' · '), text: e.description, more: '', href: '' }))
}

export async function Published({ type }: { type: 'ventures' | 'news' | 'events' }) {
  const items = await load(type).catch(error => { console.error('Public listing error:', error); return null })
  // The ventures page already has static content, so add nothing when empty
  if (type === 'ventures' && !items?.length) return null
  return (
    <section className="container mx-auto grid gap-6 px-4 py-12 md:grid-cols-2 lg:grid-cols-3">
      {!items && <p>This content is unavailable right now.</p>}
      {items?.length === 0 && <p>Nothing has been published yet.</p>}
      {items?.map(i => (
        <article key={i.id} className="space-y-2 rounded-lg border p-6">
          <p className="text-sm text-muted-foreground">{i.meta}</p>
          <h2 className="text-xl font-bold">{i.href ? <Link href={i.href} className="hover:underline">{i.title}</Link> : i.title}</h2>
          <p className="whitespace-pre-line">{i.text}</p>
          {i.more && <details><summary className="cursor-pointer">Read more</summary><p className="whitespace-pre-line">{i.more}</p></details>}
        </article>
      ))}
    </section>
  )
}
