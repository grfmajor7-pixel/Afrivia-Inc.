'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export function StatusButtons({ id, status }: { id: string; status: string }) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function change(next: string) {
    if (!window.confirm(`Mark this application as ${next}? The applicant may be emailed.`)) return
    setBusy(true)
    const res = await fetch(`/api/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: next }) })
    setMessage(res.ok ? 'Status updated' : (await res.json()).error)
    setBusy(false)
    router.refresh()
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {['Under Review', 'Accepted', 'Rejected', 'Waitlisted'].map(s => <Button key={s} variant="outline" disabled={busy || s === status} onClick={() => change(s)}>{s}</Button>)}
      {message && <span role="status">{message}</span>}
    </div>
  )
}
