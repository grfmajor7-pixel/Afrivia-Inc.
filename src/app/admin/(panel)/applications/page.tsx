'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type App = { id: string; referenceNumber: string; applicantName: string; applicantEmail: string; applicantPhone: string | null; status: string; submittedAt: string; program: { id: string; title: string } | null; paymentSubmissions: { status: string }[]; assignee: { firstName: string | null; lastName: string | null; email: string } | null }
export const STATUSES = ['Submitted', 'UnderReview', 'Shortlisted', 'Accepted', 'Rejected', 'Waitlisted', 'Withdrawn']

export default function ApplicationsPage() {
  const [apps, setApps] = useState<App[]>([])
  const [stats, setStats] = useState<Record<string, number>>({})
  const [programs, setPrograms] = useState<{ id: string; title: string }[]>([])
  const [status, setStatus] = useState('')
  const [programId, setProgramId] = useState('')
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { fetch('/api/programs').then((r) => (r.ok ? r.json() : { programs: [] })).then((d) => setPrograms(d.programs ?? [])) }, [])
  const load = useCallback(async () => {
    setLoading(true); setError('')
    const r = await fetch(`/api/applications?${new URLSearchParams({ ...(status && { status }), ...(programId && { programId }), ...(q && { q }) })}`)
    const d = await r.json()
    if (!r.ok) setError(d.error); else { setApps(d.applications); setStats(d.stats) }
    setLoading(false)
  }, [status, programId, q])
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])

  const total = Object.values(stats).reduce((a, b) => a + b, 0)
  return (
    <div className="space-y-5 p-6">
      <h1 className="text-2xl font-semibold">Applications</h1>
      <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm"><span><strong className="text-xl">{total}</strong> total</span>{STATUSES.map((s) => <span key={s} className="text-muted-foreground"><strong className="text-foreground">{stats[s] ?? 0}</strong> {s}</span>)}</div>
      <div className="flex flex-wrap gap-3">
        <input aria-label="Search" placeholder="Search name, email or reference" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-64 rounded-md border px-3 py-2 text-sm" />
        <select aria-label="Program" value={programId} onChange={(e) => setProgramId(e.target.value)} className="rounded-md border px-3 py-2 text-sm"><option value="">All programs</option>{programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-md border px-3 py-2 text-sm"><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-red-800">{error}</p>}
      {loading ? <p role="status">Loading…</p> : apps.length === 0 ? <p className="text-muted-foreground">No applications match.</p> : (
        <Table>
          <TableHeader><TableRow><TableHead>Reference</TableHead><TableHead>Applicant</TableHead><TableHead>Program</TableHead><TableHead>Submitted</TableHead><TableHead>Contact</TableHead><TableHead>Status</TableHead><TableHead>Payment</TableHead><TableHead>Assigned to</TableHead></TableRow></TableHeader>
          <TableBody>{apps.map((a) => (
            <TableRow key={a.id}>
              <TableCell><Link className="font-mono text-xs underline" href={`/admin/applications/${a.id}`}>{a.referenceNumber}</Link></TableCell>
              <TableCell>{a.applicantName}</TableCell><TableCell>{a.program?.title ?? '—'}</TableCell><TableCell>{new Date(a.submittedAt).toLocaleDateString()}</TableCell>
              <TableCell className="text-sm">{a.applicantEmail}<br />{a.applicantPhone}</TableCell><TableCell><Badge variant="outline">{a.status}</Badge></TableCell>
              <TableCell className="text-sm">{a.paymentSubmissions[0]?.status ?? '—'}</TableCell>
            <TableCell className="text-sm">{a.assignee ? `${a.assignee.firstName ?? ''} ${a.assignee.lastName ?? ''}`.trim() || a.assignee.email : '—'}</TableCell></TableRow>))}</TableBody>
        </Table>)}
      <div className="flex flex-wrap items-center gap-3 border-t pt-4 text-sm"><span className="text-muted-foreground">Export current filters:</span>{(['csv', 'xlsx', 'pdf'] as const).map((f) => <a key={f} className="rounded-md border px-3 py-1 uppercase" href={`/api/applications/export?${new URLSearchParams({ format: f, ...(status && { status }), ...(programId && { programId }) })}`}>{f}</a>)}</div>
    </div>
  )
}
