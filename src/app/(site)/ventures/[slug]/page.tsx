import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
const PUBLIC = ['Active', 'Published', 'InDevelopment', 'ComingSoon']
const get = async (slug: string) => { const v = await prisma.venture.findUnique({ where: { slug } }); return v && PUBLIC.includes(v.status) ? v : null }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const v = await get((await params).slug); if (!v) return { title: 'Venture not found' }
  const title = v.seoTitle || `${v.name} | AFRIVIA`; const description = v.seoDescription || v.shortDescription
  return { title, description, alternates: { canonical: `/ventures/${v.slug}` }, openGraph: { title, description, ...(v.coverImage ? { images: [v.coverImage] } : {}) }, twitter: { card: 'summary_large_image', title, description } }
}

export default async function VenturePage({ params }: { params: Promise<{ slug: string }> }) {
  const v = await get((await params).slug); if (!v) notFound()
  const live = v.status === 'Active' || v.status === 'Published'
  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <Link href="/ventures" className="text-sm text-muted-foreground underline">← All ventures</Link>
      {v.coverImage && /* eslint-disable-next-line @next/next/no-img-element */ <img src={v.coverImage} alt="" className="mt-6 aspect-[16/7] w-full rounded-sm object-cover" />}
      <p className="mt-8 text-xs font-medium uppercase tracking-wide text-brand">{v.industry}{!live && ` · ${v.status === 'ComingSoon' ? 'Coming soon' : 'In development'}`}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-navy">{v.name}</h1>
      <p className="mt-6 whitespace-pre-line text-lg text-muted-foreground">{v.fullDescription}</p>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        {v.websiteUrl && live && <a href={v.websiteUrl} target="_blank" rel="noopener noreferrer" className="rounded-md bg-brand px-6 py-3 font-medium text-white hover:opacity-90">Visit {v.name}</a>}
        {v.contactEmail && <a className="underline" href={`mailto:${v.contactEmail}`}>{v.contactEmail}</a>}{v.contactPhone && <span>{v.contactPhone}</span>}
      </div>
    </article>
  )
}
