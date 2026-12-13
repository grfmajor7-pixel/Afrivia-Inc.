import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
const get = (slug: string) => prisma.event.findFirst({ where: { slug, status: { in: ['Published', 'Completed', 'Cancelled'] } } })

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = await get((await params).slug); if (!e) return { title: 'Event not found' }
  return { title: `${e.title} | AFRIVIA`, description: e.description.slice(0, 160), alternates: { canonical: `/events/${e.slug}` }, openGraph: { title: e.title, description: e.description.slice(0, 160), ...(e.coverImage ? { images: [e.coverImage] } : {}) } }
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const e = await get((await params).slug); if (!e) notFound()
  const form = e.registrationRequired ? await prisma.form.findFirst({ where: e.formId ? { id: e.formId, status: 'Published' } : { programId: e.programId ?? '__none__', status: 'Published' }, select: { slug: true } }) : null
  const taken = e.registrationRequired && e.registrationCapacity ? await prisma.eventRegistration.count({ where: { eventId: e.id } }) : 0
  const full = !!e.registrationCapacity && taken >= e.registrationCapacity
  const upcoming = e.status === 'Published' && e.endDate >= new Date()
  const when = (d: Date) => d.toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC'
  return (
    <article className="mx-auto max-w-2xl px-4 py-16"><Link href="/events" className="text-sm text-muted-foreground underline">← Events</Link>
      {e.coverImage && /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.coverImage} alt="" className="mt-6 w-full rounded-sm" />}
      <h1 className="mt-8 text-4xl font-semibold tracking-tight text-navy">{e.title}</h1>
      {e.status === 'Cancelled' && <p className="mt-3 rounded-md bg-red-50 p-3 text-red-800" role="status">This event has been cancelled.</p>}
      <p className="mt-4 text-muted-foreground">{when(e.startDate)} – {when(e.endDate)}</p>{e.venue && <p>Venue: {e.venue}</p>}{e.onlineMeetingLink && upcoming && <p>Online: <a className="underline" href={e.onlineMeetingLink} target="_blank" rel="noopener noreferrer">Join link</a></p>}
      <p className="mt-6 whitespace-pre-line text-lg">{e.description}</p>
      {e.registrationRequired && upcoming && <div className="mt-8">{form && !full ? <Link className="rounded-md bg-brand px-6 py-3 font-medium text-white" href={`/apply/${form.slug}?event=${e.id}`}>Register for this event</Link> : <p className="rounded-md bg-slate-100 p-3">{full ? 'This event is full.' : 'Registration is not open yet.'}</p>}</div>}
    </article>
  )
}
