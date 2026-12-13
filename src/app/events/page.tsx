import { Published } from '@/components/published'

export const dynamic = 'force-dynamic'

export default function EventsPage() {
  return (
    <main>
      <h1 className="container mx-auto px-4 pt-12 text-4xl font-bold">Events</h1>
      <Published type="events" />
    </main>
  )
}
