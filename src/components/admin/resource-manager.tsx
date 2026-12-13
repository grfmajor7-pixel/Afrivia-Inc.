'use client'

import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export type FieldType = 'markdown' | 'text' | 'textarea' | 'number' | 'date' | 'datetime' | 'select' | 'boolean' | 'lines' | 'url' | 'email'
export type FieldConfig = {
  name: string; label: string; type: FieldType; required?: boolean; options?: string[]
  optionsFrom?: { url: string; key: string; value?: string; label?: string } // load select options from API
  help?: string; createOnly?: boolean; nullable?: boolean
}
type Props = {
  title: string; endpoint: string; listKey: string; fields: FieldConfig[]; columns: { label: string; render: (row: any) => React.ReactNode }[]
  deleteLabel?: string; intro?: string; canCreate?: boolean
}

const toInput = (v: unknown, t: FieldType) => {
  if (v == null) return t === 'boolean' ? false : ''
  if (t === 'lines') { try { return (JSON.parse(v as string) as string[]).join('\n') } catch { return '' } }
  if (t === 'date') return String(v).slice(0, 10)
  if (t === 'datetime') return String(v).slice(0, 16)
  return v as string | number | boolean
}

export function ResourceManager({ title, endpoint, listKey, fields, columns, deleteLabel = 'Delete', intro, canCreate = true }: Props) {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [editing, setEditing] = useState<any | 'new' | null>(null)
  const [values, setValues] = useState<Record<string, any>>({})
  const [opts, setOpts] = useState<Record<string, { value: string; label: string }[]>>({})
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const r = await fetch(endpoint); const d = await r.json()
    if (r.ok) setRows(d[listKey] ?? []); else setMsg({ ok: false, text: d.error || 'Failed to load' })
    setLoading(false)
  }, [endpoint, listKey])
  useEffect(() => { load() }, [load])
  useEffect(() => {
    fields.filter((f) => f.optionsFrom).forEach(async (f) => {
      const r = await fetch(f.optionsFrom!.url); if (!r.ok) return
      const list = (await r.json())[f.optionsFrom!.key] as any[]
      setOpts((o) => ({ ...o, [f.name]: list.map((x) => ({ value: x[f.optionsFrom!.value ?? 'id'], label: x[f.optionsFrom!.label ?? 'name'] })) }))
    })
  }, [fields])

  const openEditor = (row: any | 'new') => {
    setMsg(null); setEditing(row)
    setValues(Object.fromEntries(fields.map((f) => [f.name, row === 'new' ? (f.type === 'boolean' ? false : f.options?.[0] && f.required && f.type === 'select' ? f.options[0] : '') : toInput(row[f.name], f.type)])))
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setMsg(null)
    const isNew = editing === 'new'
    const body: Record<string, unknown> = {}
    for (const f of fields) {
      if (!isNew && f.createOnly) continue
      const v = values[f.name]
      if (f.type === 'boolean') body[f.name] = !!v
      else if (f.type === 'number') body[f.name] = v === '' ? (f.nullable ? null : undefined) : Number(v)
      else if (f.type === 'lines') body[f.name] = String(v).split('\n').map((s) => s.trim()).filter(Boolean)
      else if (f.type === 'date' || f.type === 'datetime') body[f.name] = v === '' ? (f.nullable ? null : undefined) : (f.type === 'date' ? `${v}T00:00:00Z` : new Date(v).toISOString())
      else body[f.name] = v === '' ? (f.nullable ? null : undefined) : v
    }
    const r = await fetch(isNew ? endpoint : `${endpoint}/${editing.id}`, { method: isNew ? 'POST' : 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await r.json().catch(() => ({}))
    setSaving(false)
    if (!r.ok) { setMsg({ ok: false, text: Array.isArray(d.details) ? d.details.map((x: any) => `${x.path}: ${x.message}`).join(' · ') : d.error || 'Save failed' }); return }
    setEditing(null); setMsg({ ok: true, text: isNew ? 'Created' : 'Saved' }); load()
  }

  const remove = async (row: any) => {
    if (!window.confirm(`${deleteLabel} “${row.title ?? row.name}”?`)) return
    const r = await fetch(`${endpoint}/${row.id}`, { method: 'DELETE' }); const d = await r.json().catch(() => ({}))
    setMsg({ ok: r.ok, text: r.ok ? d.message || 'Done' : d.error || 'Failed' }); if (r.ok) load()
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">{title}</h1>{canCreate && <Button onClick={() => openEditor('new')}>New</Button>}</div>
      {intro && <p className="text-sm text-muted-foreground">{intro}</p>}
      {msg && !editing && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      {loading ? <p role="status">Loading…</p> : rows.length === 0 ? <p className="text-muted-foreground">Nothing here yet.</p> : (
        <Table><TableHeader><TableRow>{columns.map((c) => <TableHead key={c.label}>{c.label}</TableHead>)}<TableHead /></TableRow></TableHeader>
          <TableBody>{rows.map((row) => (
            <TableRow key={row.id}>{columns.map((c) => <TableCell key={c.label}>{c.render(row)}</TableCell>)}
              <TableCell className="space-x-2 whitespace-nowrap"><Button size="sm" variant="outline" onClick={() => openEditor(row)}>Edit</Button><Button size="sm" variant="destructive" onClick={() => remove(row)}>{deleteLabel}</Button></TableCell></TableRow>))}</TableBody></Table>)}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{editing === 'new' ? `New — ${title}` : `Edit — ${title}`}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-4">
            {fields.filter((f) => editing === 'new' || !f.createOnly).map((f) => {
              const id = `rm-${f.name}`; const v = values[f.name] ?? ''
              const set = (x: unknown) => setValues((s) => ({ ...s, [f.name]: x }))
              const cls = 'w-full rounded-md border px-3 py-2 text-sm'
              return (
                <div key={f.name}>
                  {f.type === 'boolean'
                    ? <label className="flex items-center gap-2 text-sm"><input id={id} type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} /> {f.label}</label>
                    : <><label htmlFor={id} className="mb-1 block text-sm font-medium">{f.label}{f.required && ' *'}</label>
                      {f.type === 'markdown' ? <MarkdownField id={id} value={String(v)} onChange={set} required={f.required} /> : f.type === 'textarea' || f.type === 'lines' ? <textarea id={id} rows={f.type === 'lines' ? 4 : 5} className={cls} value={v} onChange={(e) => set(e.target.value)} required={f.required} />
                        : f.type === 'select' ? <select id={id} className={cls} value={v} onChange={(e) => set(e.target.value)} required={f.required}>{!f.required && <option value="">—</option>}{f.required && !f.options && <option value="">Select…</option>}{(f.options ?? opts[f.name]?.map((o) => o.value) ?? []).map((o) => <option key={o} value={o}>{opts[f.name]?.find((x) => x.value === o)?.label ?? o}</option>)}</select>
                        : <input id={id} className={cls} type={f.type === 'datetime' ? 'datetime-local' : f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'url' ? 'url' : f.type === 'email' ? 'email' : 'text'} step={f.type === 'number' ? 'any' : undefined} value={v} onChange={(e) => set(e.target.value)} required={f.required} />}</>}
                  {f.help && <p className="mt-1 text-xs text-muted-foreground">{f.help}</p>}
                </div>)
            })}
            {msg && !msg.ok && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{msg.text}</p>}
            <div className="flex gap-2"><Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button><Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function MarkdownField({ id, value, onChange, required }: { id: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  const [preview, setPreview] = useState<string | null>(null)
  const wrap = (a: string, b = a) => { const el = document.getElementById(id) as HTMLTextAreaElement; const { selectionStart: s0, selectionEnd: e0 } = el; onChange(value.slice(0, s0) + a + (value.slice(s0, e0) || 'text') + b + value.slice(e0)) }
  const line = (prefix: string) => onChange(value + (value && !value.endsWith('\n') ? '\n' : '') + prefix)
  const togglePreview = async () => { if (preview !== null) return setPreview(null); const r = await fetch('/api/markdown', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ markdown: value }) }); setPreview((await r.json()).html ?? '') }
  const b = 'rounded border px-2 py-0.5 text-xs'
  return (
    <div><div className="mb-1 flex flex-wrap gap-1"><button type="button" className={b} onClick={() => wrap('**')}>Bold</button><button type="button" className={b} onClick={() => wrap('*')}>Italic</button><button type="button" className={b} onClick={() => line('## Heading')}>Heading</button><button type="button" className={b} onClick={() => line('- List item')}>List</button><button type="button" className={b} onClick={() => line('> Quote')}>Quote</button><button type="button" className={b} onClick={() => wrap('[', '](https://)')}>Link</button><button type="button" className={`${b} ml-auto`} onClick={togglePreview}>{preview !== null ? 'Edit' : 'Preview'}</button></div>
      {preview !== null ? <div className="min-h-40 rounded-md border p-3 text-sm [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_ul]:list-disc" dangerouslySetInnerHTML={{ __html: preview }} /> : <textarea id={id} rows={12} className="w-full rounded-md border px-3 py-2 font-mono text-sm" value={value} onChange={(e) => onChange(e.target.value)} required={required} />}
      <p className="mt-1 text-xs text-muted-foreground">Supports Markdown: **bold**, *italic*, ## headings, lists, links, images. Raw HTML is removed.</p></div>
  )
}
