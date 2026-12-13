'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

type Data = { total: number } & Record<string, Record<string, string | number>>

export default function AnalyticsPage() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [result, setResult] = useState<{ key: string; data?: Data; error?: string }>()
  const [period, setPeriod] = useState('month')
  const key = new URLSearchParams({ from, to, period }).toString()

  useEffect(() => {
    const c = new AbortController()
    fetch('/api/analytics?' + key, { signal: c.signal })
      .then(async r => { const d = await r.json(); setResult(r.ok ? { key, data: d } : { key, error: d.error }) })
      .catch(() => { if (!c.signal.aborted) setResult({ key, error: 'Could not load analytics' }) })
    return () => c.abort()
  }, [key])

  const current = result?.key === key ? result : undefined

  function exportCsv(data: Data) {
    const cell = (v: unknown) => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`
    const rows = Object.entries(data).filter(([k]) => k !== 'total').flatMap(([section, values]) => Object.entries(values).map(([k, v]) => [section, k, v]))
    const url = URL.createObjectURL(new Blob([[['Report', 'Item', 'Value'], ...rows].map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `afrivia-report-${from || 'start'}-${to || 'today'}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold">Analytics & Reports</h1>
      <div className="flex flex-wrap gap-4">
        <label className="text-sm">From<Input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label className="text-sm">To<Input type="date" value={to} onChange={e => setTo(e.target.value)} /></label>
        <label className="text-sm">Group by<select className="block rounded-md border bg-background p-2" value={period} onChange={e => setPeriod(e.target.value)}><option value="month">Month</option><option value="quarter">Quarter</option><option value="year">Year</option></select></label>
        {current?.data && <button className="self-end rounded-md border px-4 py-2" onClick={() => exportCsv(current.data!)}>Export CSV</button>}
      </div>
      {!current && <p role="status">Loading…</p>}
      {current?.error && <p role="alert" className="text-destructive">{current.error}</p>}
      {current?.data && (
        <>
          <p>Total applications: <strong>{current.data.total}</strong></p>
          <div className="grid gap-4 lg:grid-cols-2">
            {Object.entries(current.data).filter(([k]) => k !== 'total').map(([title, rows]) => (
              <Card key={title}>
                <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
                <CardContent>
                  {Object.keys(rows).length === 0 && <p className="text-muted-foreground">No records</p>}
                  {Object.entries(rows as Record<string, string | number>).map(([k, v]) => (
                    <div key={k} className="border-b py-1">
                      <div className="flex justify-between gap-4"><span>{k}</span><span>{typeof v === 'number' ? v.toLocaleString() : v}</span></div>
                      {/* Bars compare counts only; money rows mix currencies */}
                      {typeof v === 'number' && !/\([A-Z]{3}\)$/.test(k) && <div className="h-2 rounded bg-primary" style={{ width: `${(v / Math.max(1, ...Object.values(rows).map(Number))) * 100}%` }} />}
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
