'use client'
import { useCallback, useEffect, useState } from 'react'

type T = { title: string; columns: string[]; rows: (string | number | null)[][] }
const iso = (d: Date) => d.toISOString().slice(0, 10)

export default function FinanceReportsPage() {
  const [from, setFrom] = useState(iso(new Date(Date.now() - 30 * 86_400_000))); const [to, setTo] = useState(iso(new Date())); const [g, setG] = useState('day')
  const [programId, setProgramId] = useState(''); const [methodId, setMethodId] = useState('')
  const [programs, setPrograms] = useState<{ id: string; title: string }[]>([]); const [methods, setMethods] = useState<{ id: string; name: string }[]>([])
  const [tables, setTables] = useState<T[]>([]); const [err, setErr] = useState(''); const [loading, setLoading] = useState(true)
  const q = (extra: Record<string, string> = {}) => new URLSearchParams({ from, to, granularity: g, ...(programId && { programId }), ...(methodId && { methodId }), ...extra })
  const load = useCallback(async () => { setLoading(true); setErr(''); const r = await fetch(`/api/finance/reports?${q()}`); const d = await r.json(); if (r.ok) setTables(d.tables); else setErr(d.error); setLoading(false) }, [from, to, g, programId, methodId]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [load])
  useEffect(() => { fetch('/api/programs').then((r) => (r.ok ? r.json() : { programs: [] })).then((d) => setPrograms(d.programs ?? [])); fetch('/api/payment-methods').then((r) => (r.ok ? r.json() : { paymentMethods: [] })).then((d) => setMethods(d.paymentMethods ?? [])) }, [])
  const cls = 'rounded-md border px-3 py-2 text-sm'
  const range = (days: number) => { setFrom(iso(new Date(Date.now() - days * 86_400_000))); setTo(iso(new Date())) }
  return (
    <div className="space-y-6 p-6"><h1 className="text-2xl font-semibold">Financial reports</h1>
      <p className="text-sm text-muted-foreground">“Amount claimed” is what applicants say they paid. Only “Verified revenue” is confirmed money, and currencies are never added together.</p>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex gap-2 text-sm"><button className="rounded-md border px-3 py-2" onClick={() => range(0)}>Today</button><button className="rounded-md border px-3 py-2" onClick={() => range(7)}>7 days</button><button className="rounded-md border px-3 py-2" onClick={() => range(30)}>30 days</button><button className="rounded-md border px-3 py-2" onClick={() => range(90)}>90 days</button></div>
        <label className="text-sm">From<br /><input type="date" className={cls} value={from} onChange={(e) => setFrom(e.target.value)} /></label><label className="text-sm">To<br /><input type="date" className={cls} value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <label className="text-sm">Group by<br /><select className={cls} value={g} onChange={(e) => setG(e.target.value)}><option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option></select></label>
        <label className="text-sm">Program<br /><select className={cls} value={programId} onChange={(e) => setProgramId(e.target.value)}><option value="">All</option>{programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
        <label className="text-sm">Method<br /><select className={cls} value={methodId} onChange={(e) => setMethodId(e.target.value)}><option value="">All</option>{methods.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label></div>
      <div className="flex items-center gap-3 text-sm"><span className="text-muted-foreground">Export:</span>{(['csv', 'xlsx', 'pdf'] as const).map((f) => <a key={f} className="rounded-md border px-3 py-1 uppercase" href={`/api/finance/reports?${q({ format: f })}`}>{f}</a>)}</div>
      {err && <p role="alert" className="text-red-700">{err}</p>}
      {loading ? <p role="status">Loading…</p> : tables.map((t) => (
        <section key={t.title}><h2 className="mb-2 font-medium">{t.title}</h2>
          {t.rows.length === 0 ? <p className="text-sm text-muted-foreground">No data in this range.</p> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground">{t.columns.map((c) => <th key={c} className="py-1 pr-4">{c}</th>)}</tr></thead><tbody>{t.rows.map((r, i) => <tr key={i} className="border-t">{r.map((c, j) => <td key={j} className="py-1 pr-4">{c}</td>)}</tr>)}</tbody></table></div>}</section>))}
    </div>
  )
}
