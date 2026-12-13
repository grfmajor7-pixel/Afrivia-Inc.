'use client'

import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ClassPlanner } from '@/components/admin/class-planner'

type Opt = { id: string; label: string; optionType: string; isActive: boolean; applicants: number }
type Cfg = { id: string; title: string; maxDaysPerWeek: number; weeklyTrainingHours: number; sessionDuration: number | null; maxClassCapacity: number | null }
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function SchedulingPage() {
  const [programs, setPrograms] = useState<{ id: string; title: string }[]>([])
  const [pid, setPid] = useState('')
  const [cfg, setCfg] = useState<Cfg | null>(null)
  const [opts, setOpts] = useState<Opt[]>([])
  const [days, setDays] = useState<string[]>([])
  const [slots, setSlots] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => { fetch('/api/programs').then((r) => r.json()).then((d) => { setPrograms(d.programs ?? []); if (d.programs?.[0]) setPid(d.programs[0].id) }) }, [])
  const load = useCallback(async () => {
    if (!pid) return
    const r = await fetch(`/api/scheduling?programId=${pid}`); const d = await r.json()
    if (!r.ok) { setMsg({ ok: false, text: d.error }); return }
    setCfg(d.program); setOpts(d.options)
    setDays(d.options.filter((o: Opt) => o.optionType === 'weekday' && o.isActive).map((o: Opt) => o.label))
    setSlots(d.options.filter((o: Opt) => o.optionType === 'time_slot' && o.isActive).map((o: Opt) => o.label).join('\n'))
  }, [pid])
  useEffect(() => { load() }, [load])

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!cfg) return
    const r = await fetch('/api/scheduling', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ programId: pid, maxDaysPerWeek: cfg.maxDaysPerWeek, weeklyTrainingHours: cfg.weeklyTrainingHours, sessionDuration: cfg.sessionDuration || null, maxClassCapacity: cfg.maxClassCapacity || null, weekdays: days, timeSlots: slots.split('\n').map((s) => s.trim()).filter(Boolean) }) })
    const d = await r.json(); setMsg({ ok: r.ok, text: r.ok ? 'Scheduling saved. The public form uses these values immediately.' : d.error }); if (r.ok) load()
  }
  const num = (k: keyof Cfg) => (e: React.ChangeEvent<HTMLInputElement>) => setCfg({ ...cfg!, [k]: e.target.value === '' ? null : Number(e.target.value) } as Cfg)

  return (
    <div className="max-w-4xl space-y-5 p-6">
      <h1 className="text-2xl font-semibold">Scheduling</h1>
      <p className="text-sm text-muted-foreground">Applicants submit availability preferences only. AFRIVIA decides the final timetable. Use the planner below to group candidates into classes.</p>
      <select aria-label="Program" className="rounded-md border px-3 py-2 text-sm" value={pid} onChange={(e) => setPid(e.target.value)}>{programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      {cfg && (
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <label className="text-sm">Max days / week<input type="number" min={0} max={7} className="mt-1 w-full rounded-md border px-3 py-2" value={cfg.maxDaysPerWeek} onChange={num('maxDaysPerWeek')} /></label>
            <label className="text-sm">Weekly hours<input type="number" min={0} step="0.5" className="mt-1 w-full rounded-md border px-3 py-2" value={cfg.weeklyTrainingHours} onChange={num('weeklyTrainingHours')} /></label>
            <label className="text-sm">Session (minutes)<input type="number" min={15} className="mt-1 w-full rounded-md border px-3 py-2" value={cfg.sessionDuration ?? ''} onChange={num('sessionDuration')} /></label>
            <label className="text-sm">Class capacity<input type="number" min={1} className="mt-1 w-full rounded-md border px-3 py-2" value={cfg.maxClassCapacity ?? ''} onChange={num('maxClassCapacity')} /></label>
          </div>
          <fieldset><legend className="mb-1 text-sm font-medium">Days offered</legend><div className="flex flex-wrap gap-3">{DAYS.map((d) => <label key={d} className="flex items-center gap-1 text-sm"><input type="checkbox" checked={days.includes(d)} onChange={(e) => setDays((c) => (e.target.checked ? [...c, d] : c.filter((x) => x !== d)))} />{d}</label>)}</div></fieldset>
          <label className="block text-sm font-medium">Time slots offered (one per line, e.g. “Morning (8:00–10:00)”)<textarea rows={4} className="mt-1 w-full rounded-md border px-3 py-2 font-normal" value={slots} onChange={(e) => setSlots(e.target.value)} /></label>
          <Button type="submit">Save scheduling</Button>
        </form>)}
      {opts.length > 0 && (
        <div><h2 className="mb-2 font-medium">Applicants by stated availability</h2>
          <table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground"><th className="py-1">Option</th><th>Type</th><th>Applicants</th></tr></thead>
            <tbody>{opts.filter((o) => o.isActive).map((o) => <tr key={o.id} className="border-t"><td className="py-1">{o.label}</td><td>{o.optionType === 'weekday' ? 'Day' : 'Time'}</td><td>{o.applicants}</td></tr>)}</tbody></table></div>)}
      {pid && <div className="border-t pt-6"><ClassPlanner programId={pid} slots={opts.filter((o) => o.optionType === 'time_slot' && o.isActive).map((o) => o.label)} /></div>}
    </div>
  )
}
