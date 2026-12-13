import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { getSettings, lines } from '@/lib/settings'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'About AFRIVIA', description: 'Who we are, the meaning behind AFRIVIA, and our approach.', alternates: { canonical: '/about' } }

export default async function AboutPage() {
  const [s, team] = await Promise.all([getSettings(), prisma.teamMember.findMany({ where: { isActive: true }, orderBy: { displayOrder: 'asc' } })])
  // Sections with no text are omitted instead of being filled with invented content.
  const sections: [string, string][] = [['Who we are', s['about.who']], ['Our story', s['about.story']], ['The meaning behind AFRIVIA', s['about.meaning']], ['Our vision', s['about.vision']], ['Our mission', s['about.mission']], ['Our approach', s['about.approach']]]
  const values = lines(s['about.values'])
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-semibold tracking-tight text-navy md:text-5xl">About AFRIVIA</h1>
      <div className="mt-12 space-y-12">
        {sections.filter(([, t]) => t.trim()).map(([h, t]) => <section key={h} className="grid gap-4 md:grid-cols-3"><h2 className="text-xl font-semibold text-navy">{h}</h2><p className="whitespace-pre-line text-muted-foreground md:col-span-2">{t}</p></section>)}
        {values.length > 0 && <section className="grid gap-4 md:grid-cols-3"><h2 className="text-xl font-semibold text-navy">Our core values</h2><ul className="grid gap-2 sm:grid-cols-2 md:col-span-2">{values.map((v) => <li key={v} className="border-l-2 border-gold pl-3">{v}</li>)}</ul></section>}
        {team.length > 0 && <section><h2 className="mb-6 text-xl font-semibold text-navy">Leadership & team</h2>
          <ul className="grid gap-8 sm:grid-cols-2">{team.map((m) => <li key={m.id} className="flex gap-4">{m.photograph && /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.photograph} alt={m.name} className="h-20 w-20 rounded-full object-cover" />}<div><h3 className="font-semibold">{m.name}</h3><p className="text-sm text-brand">{m.position}</p><p className="mt-2 text-sm text-muted-foreground">{m.biography}</p>{m.linkedInUrl && <a className="mt-1 inline-block text-sm underline" href={m.linkedInUrl} target="_blank" rel="noopener noreferrer">Professional profile</a>}</div></li>)}</ul></section>}
      </div>
    </div>
  )
}
