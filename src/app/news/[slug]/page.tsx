import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const article = await prisma.article.findFirst({ where: { slug: (await params).slug, status: 'Published' } })
  if (!article) notFound()
  return (
    <article className="container mx-auto max-w-3xl space-y-4 px-4 py-12">
      <h1 className="text-4xl font-bold">{article.title}</h1>
      <p className="text-muted-foreground">{article.author}</p>
      {/* Plain text on purpose: stored content is never run as HTML */}
      <div className="whitespace-pre-line">{article.content}</div>
    </article>
  )
}
