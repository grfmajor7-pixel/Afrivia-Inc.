import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { loadApplyContext, endOfDayIfMidnight } from '@/lib/apply'
import { getActor } from '@/lib/rbac'
import { isPublicProgram } from '@/lib/public-programs'

export const dynamic = 'force-dynamic'
const PUBLIC = ['Published', 'ApplicationsOpen', 'ApplicationsClosed', 'Completed']
const list = (s: string | null): string[] => { try { return s ? JSON.parse(s) : [] } catch { return [] } }
const fmt = (d: Date | null) => (d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : null)
const money = (n: number, c: string) => `${c} ${n % 1 ? n.toFixed(2) : n}`

async function getProgram(slug: string) {
  const p = await prisma.program.findUnique({ where: { slug }, include: { category: true, faqs: { orderBy: { displayOrder: 'asc' } }, media: { where: { mediaType: 'gallery' }, orderBy: { displayOrder: 'asc' } }, forms: { where: { status: 'Published' }, select: { slug: true }, take: 1 } } })
  if (!p) return null
  if (isPublicProgram(p, PUBLIC)) return { ...p, preview: false }
  // Drafts/scheduled/archived are visible only to signed-in staff with access (preview before publishing).
  const actor = await getActor()
  return actor && actor.can('programs.view') && actor.canAccessProgram(p.id) ? { ...p, preview: true } : null
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProgram((await params).slug)
  if (!p) return { title: 'Program not found' }
  const title = p.seoTitle || `${p.title} | AFRIVIA`
  const description = p.seoDescription || p.shortDescription
  return { title, description, alternates: { canonical: `/programs/${p.slug}` }, openGraph: { title, description, type: 'website', ...(p.coverImage ? { images: [p.coverImage] } : {}) }, twitter: { card: 'summary_large_image', title, description } }
}

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProgram((await params).slug)
  if (!p) notFound()
  const formSlug = p.forms[0]?.slug
  const ctx = formSlug ? await loadApplyContext(formSlug) : null
  const closedReason = !formSlug ? 'Applications are not available for this program yet.' : ctx?.closedReason ?? null
  const now = new Date()
  const status = !closedReason ? 'Applications open' : p.registrationOpenDate && now < p.registrationOpenDate ? `Applications open ${fmt(p.registrationOpenDate)}` : 'Applications closed'
  const curriculum = list(p.curriculum), objectives = list(p.objectives), benefits = list(p.benefits)
  const wa = (p.whatsappNumber ?? '').split(/[\/,]/).map((s) => s.trim()).filter(Boolean)
  const fees: string[] = []
  if (p.tuitionFee === 0) fees.push('Tuition: free')
  else if (p.tuitionFee) fees.push(`Tuition: ${money(p.tuitionFee, p.currency)}`)
  if (p.registrationFee) fees.push(`Registration fee: ${money(p.registrationFee, p.currency)}`)
  if (p.applicationFee) fees.push(`Application fee: ${money(p.applicationFee, p.currency)}`)
  const dates: [string, string | null][] = [['Registration opens', fmt(p.registrationOpenDate)], ['Registration closes', fmt(p.registrationCloseDate && endOfDayIfMidnight(p.registrationCloseDate))], ['Program starts', fmt(p.programCommencementDate)], ['Program ends', fmt(p.programCompletionDate)]]
  const jsonLd = { '@context': 'https://schema.org', '@type': 'Course', name: p.title, description: p.shortDescription, provider: { '@type': 'Organization', name: 'AFRIVIA INC.' } }

  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      {p.preview && <p className="mb-6 rounded-md bg-amber-100 p-3 text-sm text-amber-900" role="status">Preview only: this program is <strong>{p.status}</strong> and not visible to the public.</p>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Link href="/programs" className="text-sm text-muted-foreground underline">← All programs</Link>
      {p.coverImage && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.coverImage} alt="" className="mt-6 aspect-[16/6] w-full rounded-sm object-cover" />}
      <header className="mt-6 border-b pb-8">
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-800">{p.category.name} · {p.programType}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{p.title}</h1>
        {p.headline && <p className="mt-3 text-xl text-emerald-800">{p.headline}</p>}
        <p className="mt-4 text-lg text-muted-foreground">{p.shortDescription}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          {!closedReason && formSlug
            ? <Link href={`/apply/${formSlug}`} className="inline-flex min-h-12 items-center rounded-md bg-emerald-800 px-6 font-medium text-white hover:bg-emerald-900">Apply now</Link>
            : <span className="inline-flex min-h-12 items-center rounded-md bg-slate-200 px-6 font-medium text-slate-600" aria-disabled="true">Applications unavailable</span>}
          <span className="text-sm font-medium" role="status">{status}</span>
        </div>
        {closedReason && <p className="mt-3 text-sm text-amber-800">{closedReason}</p>}
      </header>

      <section className="mt-10"><h2 className="text-2xl font-semibold">Overview</h2><p className="mt-3 whitespace-pre-line text-slate-700">{p.fullDescription}</p></section>
      {objectives.length > 0 && <section className="mt-10"><h2 className="text-2xl font-semibold">Objectives</h2><ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">{objectives.map((o) => <li key={o}>{o}</li>)}</ul></section>}
      {curriculum.length > 0 && <section className="mt-10"><h2 className="text-2xl font-semibold">{p.programType.toLowerCase().includes('support') ? 'Services' : 'Curriculum'}</h2><ol className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">{curriculum.map((c, i) => <li key={c} className="flex gap-3 border-b py-2"><span className="w-6 text-emerald-800">{i + 1}</span>{c}</li>)}</ol></section>}
      {benefits.length > 0 && <section className="mt-10"><h2 className="text-2xl font-semibold">Benefits</h2><ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">{benefits.map((o) => <li key={o}>{o}</li>)}</ul></section>}
      {p.eligibilityRequirements && <section className="mt-10"><h2 className="text-2xl font-semibold">Eligibility</h2><p className="mt-3 whitespace-pre-line text-slate-700">{p.eligibilityRequirements}</p></section>}

      <section className="mt-10 grid gap-8 sm:grid-cols-2">
        <div><h2 className="text-2xl font-semibold">Duration & fees</h2><dl className="mt-3 space-y-1 text-slate-700">{p.duration && <div>Duration: {p.duration}</div>}{fees.map((f) => <div key={f}>{f}</div>)}{fees.length === 0 && <div>No fees configured.</div>}{p.paymentRequired && <div className="text-sm text-slate-500">Payment details are shown during registration. Registration is confirmed only after payment is verified.</div>}</dl></div>
        {dates.some(([, v]) => v) && <div><h2 className="text-2xl font-semibold">Important dates</h2><dl className="mt-3 space-y-1 text-slate-700">{dates.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="inline text-slate-500">{k}: </dt><dd className="inline">{v}</dd></div>)}</dl></div>}
      </section>

      {p.media.length > 0 && <section className="mt-10"><h2 className="text-2xl font-semibold">Gallery</h2><ul className="mt-4 grid gap-3 sm:grid-cols-3">{p.media.map((m) => <li key={m.id}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={m.url} alt={m.caption ?? ''} className="aspect-square w-full rounded-sm object-cover" />{m.caption && <p className="mt-1 text-xs text-slate-600">{m.caption}</p>}</li>)}</ul></section>}
      {p.faqs.length > 0 && <section className="mt-10"><h2 className="text-2xl font-semibold">FAQs</h2><div className="mt-3 divide-y">{p.faqs.map((f) => <details key={f.id} className="py-3"><summary className="cursor-pointer font-medium">{f.question}</summary><p className="mt-2 text-slate-700">{f.answer}</p></details>)}</div></section>}

      {(wa.length > 0 || p.contactEmail) && <section className="mt-10 border-t pt-8"><h2 className="text-2xl font-semibold">Contact</h2><ul className="mt-3 space-y-1">{wa.map((n) => <li key={n}>WhatsApp: <a className="underline" href={`https://wa.me/${n.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">{n}</a></li>)}{p.contactEmail && <li>Email: <a className="underline" href={`mailto:${p.contactEmail}`}>{p.contactEmail}</a></li>}</ul></section>}
    </article>
  )
}
