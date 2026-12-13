'use client'
import { useEffect, useState } from 'react'

type Prog = { id: string; title: string }
type App = { status: string; program: { id: string } | null; submittedAt: string }
const STATUSES = ['Submitted', 'UnderReview', 'Shortlisted', 'Accepted', 'Rejected', 'Waitlisted', 'Withdrawn']

export default function ProgramReportsPage() {
  const [programs, setPrograms] = useState<Prog[]>([]); const [apps, setApps] = useState<App[]>([]); const [programId, setProgramId] = useState(''); const [status, setStatus] = useState(''); const [from, setFrom] = useState(''); const [to, setTo] = useState(''); const [err, setErr] = useState('')
  useEffect(() => { fetch('/api/programs').then((r) => (r.ok ? r.json() : { programs: [] })).then((d) => setPrograms(d.programs ?? [])) }, [])
  useEffect(() => { const q = new URLSearchParams({ ...(from && { from }), ...(to && { to }) }); fetch(`/api/applications?${q}`).then(async (r) => { const d = await r.json(); if (r.ok) setApps(d.applications); else setErr(d.error) }) }, [from, to])
  const exportQ = new URLSearchParams({ ...(programId && { programId }), ...(status && { status }), ...(from && { from }), ...(to && { to }) })
  const rows = programs.map((p) => { const a = apps.filter((x) => x.program?.id === p.id); return { p, total: a.length, by: Object.fromEntries(STATUSES.map((s) => [s, a.filter((x) => x.status === s).length])) } })
  const cls = 'rounded-md border px-3 py-2 text-sm'
  return (
    <div className="space-y-6 p-6"><h1 className="text-2xl font-semibold">Program reports</h1>
      {err && <p role="alert" className="text-red-700">{err}</p>}
      <div className="flex flex-wrap items-end gap-3"><label className="text-sm">Program<br /><select className={cls} value={programId} onChange={(e) => setProgramId(e.target.value)}><option value="">All</option>{programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
        <label className="text-sm">Status<br /><select className={cls} value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="text-sm">From<br /><input type="date" className={cls} value={from} onChange={(e) => setFrom(e.target.value)} /></label><label className="text-sm">To<br /><input type="date" className={cls} value={to} onChange={(e) => setTo(e.target.value)} /></label></div>
      <div className="flex items-center gap-3 text-sm"><span className="text-muted-foreground">Download full applications report:</span>{(['csv', 'xlsx', 'pdf'] as const).map((f) => <a key={f} className="rounded-md border px-3 py-1 uppercase" href={`/api/applications/export?${new URLSearchParams({ format: f, ...Object.fromEntries(exportQ) })}`}>{f}</a>)}</div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground"><th className="py-1">Program</th><th>Total</th>{STATUSES.map((s) => <th key={s}>{s}</th>)}</tr></thead>
        <tbody>{rows.map(({ p, total, by }) => <tr key={p.id} className="border-t"><td className="py-1.5">{p.title}</td><td className="font-medium">{total}</td>{STATUSES.map((s) => <td key={s}>{by[s]}</td>)}</tr>)}</tbody></table></div>
      <p className="text-xs text-muted-foreground">Counts reflect the applications you are allowed to see within the selected dates.</p>
    </div>
  )
}
