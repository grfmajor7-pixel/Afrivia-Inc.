import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Events | AFRIVIA', description: 'Upcoming AFRIVIA events and activities.', alternates: { canonical: '/events' } }

export default async function EventsPage() {
  const now = new Date()
  const events = await prisma.event.findMany({ where: { status: { in: ['Published', 'Completed'] } }, orderBy: { startDate: 'asc' }, take: 60 })
  const upcoming = events.filter((e) => e.endDate >= now && e.status === 'Published'), past = events.filter((e) => !(e.endDate >= now && e.status === 'Published')).reverse()
  const row = (e: (typeof events)[number]) => <li key={e.id} className="py-5"><p className="text-xs text-muted-foreground">{e.startDate.toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' })} UTC</p><h3 className="mt-1 text-xl font-semibold"><Link className="hover:underline" href={`/events/${e.slug}`}>{e.title}</Link></h3>{e.venue && <p className="text-sm text-muted-foreground">{e.venue}</p>}</li>
  return (
    <div className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-4xl font-semibold tracking-tight text-navy">Events</h1>
      <h2 className="mt-10 text-lg font-semibold">Upcoming</h2>{upcoming.length ? <ul className="divide-y border-y">{upcoming.map(row)}</ul> : <p className="mt-2 text-muted-foreground">No upcoming events at the moment.</p>}
      {past.length > 0 && <><h2 className="mt-12 text-lg font-semibold">Past events</h2><ul className="divide-y border-y">{past.map(row)}</ul></>}</div>
  )
}
