import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'News & Insights | AFRIVIA', description: 'Announcements, program updates and articles from AFRIVIA.', alternates: { canonical: '/news' } }

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams
  const [cats, articles] = await Promise.all([
    prisma.articleCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.article.findMany({ where: { status: 'Published', ...(category ? { category: { slug: category } } : {}) }, orderBy: { publishedAt: 'desc' }, take: 50, include: { category: { select: { name: true } } } }),
  ])
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-semibold tracking-tight text-navy">News & Insights</h1>
      {cats.length > 0 && <nav aria-label="Categories" className="mt-6 flex flex-wrap gap-3 text-sm"><Link href="/news" className={!category ? 'font-semibold underline' : 'underline'}>All</Link>{cats.map((c) => <Link key={c.id} href={`/news?category=${c.slug}`} className={category === c.slug ? 'font-semibold underline' : 'underline'}>{c.name}</Link>)}</nav>}
      {articles.length === 0 ? <p className="mt-10 text-muted-foreground">No articles have been published yet.</p> : <div className="mt-10 divide-y border-y">{articles.map((a) => (
        <article key={a.id} className="py-6"><p className="text-xs text-muted-foreground">{a.category.name}{a.publishedAt && ` · ${a.publishedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`}</p>
          <h2 className="mt-1 text-2xl font-semibold"><Link className="hover:underline" href={`/news/${a.slug}`}>{a.title}</Link></h2><p className="mt-2 text-muted-foreground">{a.summary}</p></article>))}</div>}
    </div>
  )
}
