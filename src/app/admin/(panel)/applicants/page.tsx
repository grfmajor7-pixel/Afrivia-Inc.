'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
type A = { name: string; email: string; phone: string | null; applications: { id: string; reference: string; program: string; status: string }[] }
export default function ApplicantsPage() {
  const [rows, setRows] = useState<A[]>([]); const [q, setQ] = useState(''); const [err, setErr] = useState('')
  useEffect(() => { fetch('/api/applicants').then(async (r) => { const d = await r.json(); if (r.ok) setRows(d.applicants); else setErr(d.error) }) }, [])
  const shown = rows.filter((r) => !q || `${r.name} ${r.email} ${r.phone ?? ''}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="space-y-4 p-6"><h1 className="text-2xl font-semibold">Applicants</h1>
      <input aria-label="Search applicants" placeholder="Search name, email or phone" className="w-full max-w-md rounded-md border px-3 py-2 text-sm" value={q} onChange={(e) => setQ(e.target.value)} />
      {err && <p role="alert" className="text-red-700">{err}</p>}
      {shown.length === 0 ? <p className="text-muted-foreground">No applicants yet.</p> : <ul className="divide-y border-y">{shown.map((a) => (
        <li key={a.email} className="py-3 text-sm"><strong>{a.name}</strong> · {a.email}{a.phone && ` · ${a.phone}`}
          <ul className="mt-1 text-muted-foreground">{a.applications.map((x) => <li key={x.id}><Link className="underline" href={`/admin/applications/${x.id}`}>{x.reference}</Link> — {x.program} — {x.status}</li>)}</ul></li>))}</ul>}
    </div>
  )
}
