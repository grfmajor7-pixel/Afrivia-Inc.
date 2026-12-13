'use client'
import { useEffect, useState } from 'react'

type KV = { key: string; count: number }
type Data = {
  days: number; visits: { pageViews: number; uniqueSessions: number }; popularPages: KV[]; programViews: KV[]; applyVisits: KV[]; formStarts: KV[]
  funnel: { applyVisitSessions: number; formStartSessions: number; submissions: number; conversionRate: number | null }
  applications: { total: number; byProgram: KV[]; byStatus: KV[]; byDay: { date: string; count: number }[] }
  campaigns: { campaign: string; applyVisits: number; submissions: number }[]
}

function Bars({ rows, empty }: { rows: KV[]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">{empty}</p>
  const max = Math.max(...rows.map((r) => r.count))
  return <ul className="space-y-1.5 text-sm">{rows.map((r) => <li key={r.key}><div className="flex justify-between"><span className="truncate pr-2">{r.key}</span><span className="tabular-nums">{r.count}</span></div><div className="h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-emerald-700" style={{ width: `${(r.count / max) * 100}%` }} /></div></li>)}</ul>
}

export default function AnalyticsPage() {
  const [days, setDays] = useState(30); const [d, setD] = useState<Data | null>(null); const [err, setErr] = useState('')
  useEffect(() => { setD(null); fetch(`/api/analytics?days=${days}`).then(async (r) => { const j = await r.json(); if (r.ok) setD(j); else setErr(j.error) }) }, [days])
  if (err) return <p role="alert" className="p-6 text-red-700">{err}</p>
  return (
    <div className="space-y-8 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">Analytics</h1>
        <select aria-label="Period" className="rounded-md border px-3 py-2 text-sm" value={days} onChange={(e) => setDays(Number(e.target.value))}>{[7, 30, 90, 365].map((n) => <option key={n} value={n}>Last {n} days</option>)}</select></div>
      {!d ? <p role="status">Loading…</p> : (<>
        <p className="text-sm text-muted-foreground">Visit figures are first-party and only cover traffic since tracking was deployed; visitors with Do-Not-Track or Global Privacy Control enabled are not counted.</p>
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-5">
          {[['Page views', d.visits.pageViews], ['Visitor sessions', d.visits.uniqueSessions], ['Application link visits', d.funnel.applyVisitSessions], ['Form starts', d.funnel.formStartSessions], ['Submissions', d.funnel.submissions]].map(([k, v]) => <div key={k as string} className="border-l-2 border-emerald-700 pl-3"><div className="text-3xl font-semibold">{v}</div><div className="text-sm text-muted-foreground">{k}</div></div>)}
        </div>
        <p className="text-sm">Application conversion (submissions ÷ link-visit sessions): <strong>{d.funnel.conversionRate === null ? 'not enough data' : `${d.funnel.conversionRate}%`}</strong></p>
        <div className="grid gap-10 md:grid-cols-2">
          <section><h2 className="mb-2 font-medium">Popular pages</h2><Bars rows={d.popularPages} empty="No visits recorded yet." /></section>
          <section><h2 className="mb-2 font-medium">Program page views</h2><Bars rows={d.programViews} empty="No program views recorded yet." /></section>
          <section><h2 className="mb-2 font-medium">Applications by program</h2><Bars rows={d.applications.byProgram} empty="No applications in this period." /></section>
          <section><h2 className="mb-2 font-medium">Applications by status</h2><Bars rows={d.applications.byStatus} empty="No applications in this period." /></section>
          <section><h2 className="mb-2 font-medium">Application link visits (by form)</h2><Bars rows={d.applyVisits} empty="None yet." /></section>
          <section><h2 className="mb-2 font-medium">Applications by date</h2><Bars rows={d.applications.byDay.map((x) => ({ key: x.date, count: x.count }))} empty="No applications in this period." /></section>
        </div>
        <section><h2 className="mb-2 font-medium">Campaigns (UTM)</h2>
          {d.campaigns.length === 0 ? <p className="text-sm text-muted-foreground">No campaign-tagged traffic yet. Add <code>?utm_source=whatsapp&amp;utm_campaign=your-name</code> to shared links.</p> :
            <table className="w-full max-w-xl text-sm"><thead><tr className="text-left text-muted-foreground"><th>Campaign</th><th>Link visits</th><th>Submissions</th></tr></thead><tbody>{d.campaigns.map((c) => <tr key={c.campaign} className="border-t"><td className="py-1">{c.campaign}</td><td>{c.applyVisits}</td><td>{c.submissions}</td></tr>)}</tbody></table>}</section>
      </>)}
    </div>
  )
}
