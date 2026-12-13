import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { renderMarkdown } from '@/lib/markdown'

export const dynamic = 'force-dynamic'
const get = (slug: string) => prisma.article.findFirst({ where: { slug, status: 'Published' }, include: { category: { select: { name: true } } } })

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await get((await params).slug); if (!a) return { title: 'Article not found' }
  const title = a.seoTitle || `${a.title} | AFRIVIA`; const description = a.seoDescription || a.summary
  return { title, description, alternates: { canonical: `/news/${a.slug}` }, openGraph: { title, description, type: 'article', publishedTime: a.publishedAt?.toISOString(), ...(a.featuredImage ? { images: [a.featuredImage] } : {}) }, twitter: { card: 'summary_large_image', title, description } }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = await get((await params).slug); if (!a) notFound()
  const tags: string[] = (() => { try { return JSON.parse(a.tags ?? '[]') } catch { return [] } })()
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: a.title, datePublished: a.publishedAt?.toISOString(), author: { '@type': 'Person', name: a.author }, publisher: { '@type': 'Organization', name: 'AFRIVIA INC.' } }
  return (
    <article className="mx-auto max-w-2xl px-4 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <Link href="/news" className="text-sm text-muted-foreground underline">← News</Link>
      <p className="mt-8 text-xs font-medium uppercase tracking-wide text-brand">{a.category.name}</p>
      <h1 className="mt-2 text-4xl font-semibold leading-tight tracking-tight text-navy">{a.title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">By {a.author}{a.publishedAt && ` · ${a.publishedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`}</p>
      {a.featuredImage && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.featuredImage} alt="" className="mt-8 w-full rounded-sm" />}
      <p className="mt-8 text-xl text-muted-foreground">{a.summary}</p>
      <div className="article-body mt-8 space-y-4 text-lg leading-relaxed [&_a]:text-brand [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-gold [&_blockquote]:pl-4 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_img]:rounded-sm [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc" dangerouslySetInnerHTML={{ __html: renderMarkdown(a.content) }} />
      {tags.length > 0 && <p className="mt-10 text-sm text-muted-foreground">{tags.map((t) => `#${t}`).join('  ')}</p>}
    </article>
  )
}
