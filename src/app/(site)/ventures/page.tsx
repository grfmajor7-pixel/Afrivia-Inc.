import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Our Ventures | AFRIVIA', description: 'Ventures developed under the AFRIVIA brand.', alternates: { canonical: '/ventures' } }
const PUBLIC_VENTURE = ['Active', 'Published', 'InDevelopment', 'ComingSoon']
const LABEL: Record<string, string> = { Active: 'Active', Published: 'Active', InDevelopment: 'In development', ComingSoon: 'Coming soon' }

export default async function VenturesPage() {
  const ventures = await prisma.venture.findMany({ where: { status: { in: PUBLIC_VENTURE } }, orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'asc' }] })
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-4xl font-semibold tracking-tight text-navy">Our Ventures</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Ventures developed under the AFRIVIA brand. Status shows whether a venture is established or still being developed.</p>
      {ventures.length === 0 ? <p className="mt-10 text-muted-foreground">No ventures are published yet.</p> : <div className="mt-10 divide-y border-y">{ventures.map((v) => (
        <article key={v.id} className="grid gap-4 py-8 md:grid-cols-3"><div><p className="text-xs font-medium uppercase tracking-wide text-brand">{v.industry}</p><h2 className="mt-1 text-2xl font-semibold"><Link className="hover:underline" href={`/ventures/${v.slug}`}>{v.name}</Link></h2><p className="mt-1 text-sm text-slate-600">{LABEL[v.status]}</p></div>
          <p className="text-muted-foreground md:col-span-2">{v.shortDescription}</p></article>))}</div>}
    </div>
  )
}
