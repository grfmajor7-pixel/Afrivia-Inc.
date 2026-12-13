'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

type Def = { key: string; label: string; group: string; type: 'text' | 'textarea' | 'lines'; help?: string }

export function SettingsEditor({ title, groups, intro }: { title: string; groups: { id: string; label: string }[]; intro?: string }) {
  const [defs, setDefs] = useState<Def[]>([])
  const [vals, setVals] = useState<Record<string, string>>({})
  const [orig, setOrig] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetch('/api/settings').then(async (r) => { const d = await r.json(); if (!r.ok) return setMsg({ ok: false, text: d.error }); setDefs(d.definitions); setVals(d.values); setOrig(d.values) }) }, [])
  const mine = defs.filter((d) => groups.some((g) => g.id === d.group))
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setMsg(null)
    const changed = Object.fromEntries(mine.filter((d) => vals[d.key] !== orig[d.key]).map((d) => [d.key, vals[d.key]]))
    if (!Object.keys(changed).length) { setSaving(false); return setMsg({ ok: true, text: 'No changes to save.' }) }
    const r = await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ values: changed }) })
    const d = await r.json(); setSaving(false)
    if (r.ok) { setOrig({ ...orig, ...changed }); setMsg({ ok: true, text: 'Saved. Public pages update immediately.' }) } else setMsg({ ok: false, text: d.error })
  }
  return (
    <form onSubmit={save} className="max-w-3xl space-y-8 p-6">
      <div><h1 className="text-2xl font-semibold">{title}</h1>{intro && <p className="mt-1 text-sm text-muted-foreground">{intro}</p>}</div>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      {groups.map((g) => (
        <fieldset key={g.id} className="space-y-4"><legend className="text-lg font-medium">{g.label}</legend>
          {mine.filter((d) => d.group === g.id).map((d) => (
            <div key={d.key}><label htmlFor={d.key} className="mb-1 block text-sm font-medium">{d.label}</label>
              {d.type === 'text' ? <input id={d.key} className="w-full rounded-md border px-3 py-2 text-sm" value={vals[d.key] ?? ''} onChange={(e) => setVals({ ...vals, [d.key]: e.target.value })} />
                : <textarea id={d.key} rows={d.type === 'lines' ? 5 : 4} className="w-full rounded-md border px-3 py-2 text-sm" value={vals[d.key] ?? ''} onChange={(e) => setVals({ ...vals, [d.key]: e.target.value })} />}
              {d.help && <p className="mt-1 text-xs text-muted-foreground">{d.help}</p>}</div>))}
        </fieldset>))}
      <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
    </form>
  )
}
