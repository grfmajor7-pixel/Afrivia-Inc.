import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { getSettings, lines } from '@/lib/settings'
import { publicProgramWhere } from '@/lib/public-programs'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'AFRIVIA INC. | Building Beyond Boundaries', description: 'AFRIVIA is a forward-looking enterprise developing ventures, initiatives and solutions that create meaningful opportunities.', alternates: { canonical: '/' } }

const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default async function HomePage() {
  const now = new Date()
  const [s, ventures, programs, news] = await Promise.all([
    getSettings(),
    prisma.venture.findMany({ where: { status: { in: ['Active', 'Published'] } }, orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'asc' }], take: 3 }),
    prisma.program.findMany({ where: publicProgramWhere(['Published', 'ApplicationsOpen']), orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'asc' }], take: 4, include: { category: { select: { name: true } }, forms: { where: { status: 'Published' }, select: { slug: true }, take: 1 } } }),
    prisma.article.findMany({ where: { status: 'Published' }, orderBy: { publishedAt: 'desc' }, take: 3, select: { slug: true, title: true, summary: true, publishedAt: true } }),
  ])
  const why = lines(s['home.why.items']).map((l) => { const i = l.indexOf(':'); return i > 0 ? [l.slice(0, i), l.slice(i + 1).trim()] : [l, ''] })
  const state = (p: (typeof programs)[number]) => {
    if (!p.applicationEnabled) return 'Applications closed'
    if (p.registrationOpenDate && now < p.registrationOpenDate) return `Opens ${fmt(p.registrationOpenDate)}`
    if (p.registrationCloseDate && now > p.registrationCloseDate && p.registrationCloseDate.getUTCHours() !== 0) return 'Applications closed'
    return 'Applications open'
  }
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <svg aria-hidden className="absolute -right-24 -top-24 h-[28rem] w-[28rem] text-brand/40" viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1.5" /><circle cx="100" cy="100" r="62" stroke="#c9a227" strokeWidth="1" opacity=".7" /></svg>
        <div className="relative mx-auto max-w-6xl px-4 py-24 md:py-32">
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">{s['home.hero.headline']}</h1>
          <p className="mt-6 max-w-2xl text-lg text-white/75">{s['home.hero.text']}</p>
          <div className="mt-10 flex flex-wrap gap-4"><Link href="/about" className="rounded-md bg-brand px-6 py-3 font-medium text-white hover:opacity-90">Explore AFRIVIA</Link><Link href="/programs" className="rounded-md border border-white/40 px-6 py-3 font-medium hover:bg-white/10">Discover Our Programs</Link></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20"><div className="grid gap-10 md:grid-cols-3"><h2 className="text-3xl font-semibold tracking-tight text-navy md:col-span-1">{s['home.intro.headline']}</h2><p className="text-lg text-muted-foreground md:col-span-2">{s['home.intro.text']}</p></div></section>

      <section className="border-t bg-muted/40"><div className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-10 flex items-end justify-between"><h2 className="text-3xl font-semibold tracking-tight text-navy">Our Ventures</h2><Link className="text-sm underline" href="/ventures">All ventures</Link></div>
        {ventures.length === 0 ? <p className="text-muted-foreground">New ventures will be announced here.</p> : (
          <div className="divide-y border-y">{ventures.map((v) => (
            <div key={v.id} className="grid gap-4 py-8 md:grid-cols-3"><div><p className="text-xs font-medium uppercase tracking-wide text-brand">{v.industry}</p><h3 className="mt-1 text-2xl font-semibold">{v.name}</h3></div>
              <p className="text-muted-foreground md:col-span-1">{v.shortDescription}</p><div className="md:text-right"><Link className="font-medium text-brand underline" href={`/ventures/${v.slug}`}>Explore {v.name}</Link></div></div>))}</div>)}
      </div></section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-10 flex items-end justify-between"><h2 className="text-3xl font-semibold tracking-tight text-navy">Programs & Initiatives</h2><Link className="text-sm underline" href="/programs">All programs</Link></div>
        {programs.length === 0 ? <p className="text-muted-foreground">Programs will be announced here.</p> : (
          <div className="grid gap-x-10 gap-y-12 md:grid-cols-2">{programs.map((p) => (
            <article key={p.id}>
              {p.coverImage && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.coverImage} alt="" className="mb-4 aspect-[16/9] w-full rounded-sm object-cover" />}
              <p className="text-xs font-medium uppercase tracking-wide text-brand">{p.category.name}</p>
              <h3 className="mt-1 text-xl font-semibold"><Link href={`/programs/${p.slug}`} className="hover:underline">{p.title}</Link></h3>
              <p className="mt-2 text-muted-foreground">{p.shortDescription}</p>
              <p className="mt-3 text-sm text-slate-600">{state(p)}{p.registrationCloseDate && ` · Deadline ${fmt(p.registrationCloseDate)}`}</p>
              <p className="mt-3 flex gap-5 text-sm font-medium"><Link className="text-navy underline" href={`/programs/${p.slug}`}>View program</Link>{p.forms[0] && state(p) === 'Applications open' && <Link className="text-brand underline" href={`/apply/${p.forms[0].slug}`}>Apply now</Link>}</p>
            </article>))}</div>)}
      </section>

      <section className="border-t bg-muted/40"><div className="mx-auto max-w-6xl px-4 py-20"><h2 className="mb-10 text-3xl font-semibold tracking-tight text-navy">Why AFRIVIA</h2>
        <dl className="grid gap-x-12 gap-y-8 md:grid-cols-2">{why.map(([t, d]) => <div key={t} className="border-l-2 border-gold pl-4"><dt className="font-semibold">{t}</dt><dd className="mt-1 text-muted-foreground">{d}</dd></div>)}</dl></div></section>

      {news.length > 0 && <section className="mx-auto max-w-6xl px-4 py-20"><div className="mb-10 flex items-end justify-between"><h2 className="text-3xl font-semibold tracking-tight text-navy">Latest News & Announcements</h2><Link className="text-sm underline" href="/news">All news</Link></div>
        <div className="grid gap-8 md:grid-cols-3">{news.map((n) => <article key={n.slug}><p className="text-xs text-muted-foreground">{n.publishedAt && fmt(n.publishedAt)}</p><h3 className="mt-1 text-lg font-semibold"><Link className="hover:underline" href={`/news/${n.slug}`}>{n.title}</Link></h3><p className="mt-2 text-sm text-muted-foreground">{n.summary}</p></article>)}</div></section>}

      <section className="bg-navy text-white"><div className="mx-auto max-w-6xl px-4 py-20 text-center"><h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{s['home.cta.headline']}</h2><p className="mx-auto mt-4 max-w-xl text-white/75">{s['home.cta.text']}</p><Link href="/programs" className="mt-8 inline-block rounded-md bg-gold px-6 py-3 font-medium text-navy hover:opacity-90">Explore Opportunities</Link></div></section>
    </>
  )
}
