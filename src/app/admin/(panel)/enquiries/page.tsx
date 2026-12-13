'use client'
import { useCallback, useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'

type E = { id: string; name: string; email: string; phone: string | null; category: string; subject: string; message: string; status: string; createdAt: string }
const STATUS = ['New', 'InProgress', 'Responded', 'Closed']

export default function EnquiriesPage() {
  const [rows, setRows] = useState<E[]>([]); const [open, setOpen] = useState<string | null>(null); const [msg, setMsg] = useState('')
  const [filter, setFilter] = useState('')
  const load = useCallback(async () => { const r = await fetch('/api/contact'); const d = await r.json(); if (r.ok) setRows(d.enquiries); else setMsg(d.error) }, [])
  useEffect(() => { load() }, [load])
  const set = async (id: string, status: string) => { const r = await fetch(`/api/contact/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }); if (r.ok) load(); else setMsg((await r.json()).error) }
  const shown = rows.filter((r) => !filter || r.status === filter)
  return (
    <div className="space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Contact enquiries</h1>
      <select aria-label="Status" className="rounded-md border px-3 py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">All</option>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
      {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
      {shown.length === 0 ? <p className="text-muted-foreground">No enquiries.</p> : <ul className="divide-y border-y">{shown.map((e) => (
        <li key={e.id} className="py-3"><button className="flex w-full items-start justify-between gap-4 text-left" onClick={() => setOpen(open === e.id ? null : e.id)} aria-expanded={open === e.id}>
          <span><strong>{e.subject}</strong><br /><span className="text-sm text-muted-foreground">{e.name} · {e.category} · {new Date(e.createdAt).toLocaleString()}</span></span><Badge variant="outline">{e.status}</Badge></button>
          {open === e.id && <div className="mt-3 space-y-3 text-sm"><p className="whitespace-pre-line">{e.message}</p>
            <p><a className="underline" href={`mailto:${e.email}?subject=${encodeURIComponent('Re: ' + e.subject)}`}>{e.email}</a>{e.phone && <> · <a className="underline" href={`https://wa.me/${e.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp {e.phone}</a></>}</p>
            <div className="flex gap-2">{STATUS.map((s) => <button key={s} disabled={s === e.status} onClick={() => set(e.id, s)} className="rounded-md border px-3 py-1 disabled:bg-slate-100">{s}</button>)}</div></div>}
        </li>))}</ul>}
    </div>
  )
}
