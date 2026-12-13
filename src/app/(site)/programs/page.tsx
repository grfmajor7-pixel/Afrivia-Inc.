import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { publicProgramWhere } from '@/lib/public-programs'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Programs & Initiatives | AFRIVIA', description: 'Explore AFRIVIA programs, training and opportunities.', alternates: { canonical: '/programs' } }

export default async function ProgramsPage() {
  const programs = await prisma.program.findMany({
    where: publicProgramWhere(['Published', 'ApplicationsOpen', 'ApplicationsClosed']), orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    include: { category: { select: { name: true } } },
  })
  const now = new Date()
  const state = (p: (typeof programs)[number]) => {
    if (!p.applicationEnabled || p.status === 'ApplicationsClosed') return 'Applications closed'
    if (p.registrationOpenDate && now < p.registrationOpenDate) return `Opens ${p.registrationOpenDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}`
    if (p.registrationCloseDate && now > p.registrationCloseDate && p.registrationCloseDate.getUTCHours() !== 0) return 'Applications closed'
    return 'Applications open'
  }
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-4xl font-semibold tracking-tight">Programs & Initiatives</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">Training, academic support and opportunities from AFRIVIA.</p>
      {programs.length === 0 ? <p className="mt-10 text-muted-foreground">No programs are published at the moment. Please check back soon.</p> : (
        <ul className="mt-10 divide-y border-y">{programs.map((p) => (
          <li key={p.id} className="py-6">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">{p.category.name}</p>
            <h2 className="mt-1 text-2xl font-semibold"><Link href={`/programs/${p.slug}`} className="hover:underline">{p.title}</Link></h2>
            <p className="mt-2 text-slate-700">{p.shortDescription}</p>
            <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-slate-600"><span>{state(p)}</span>{p.registrationCloseDate && <span>Closes {p.registrationCloseDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</span>}<Link className="font-medium text-emerald-800 underline" href={`/programs/${p.slug}`}>View program</Link></p>
          </li>))}</ul>)}
    </div>
  )
}
