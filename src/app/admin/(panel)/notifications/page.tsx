'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

type N = { id: string; type: string; title: string; message: string; link: string | null; isRead: boolean; createdAt: string }
type Def = Record<string, { subject: string; body: string; label: string }>
function Templates() {
  const [defs, setDefs] = useState<Def>({}); const [saved, setSaved] = useState<Record<string, { subject: string; htmlContent: string; isActive: boolean }>>({}); const [name, setName] = useState(''); const [subject, setSubject] = useState(''); const [body, setBody] = useState(''); const [active, setActive] = useState(true); const [msg, setMsg] = useState('')
  useEffect(() => { fetch('/api/email-templates').then(async (r) => { if (!r.ok) return; const d = await r.json(); setDefs(d.defaults); setSaved(Object.fromEntries(d.templates.map((t: { name: string; subject: string; htmlContent: string; isActive: boolean }) => [t.name, t]))) }) }, [])
  const pick = (n: string) => { setName(n); setMsg(''); const t = saved[n]; setSubject(t?.subject ?? defs[n]?.subject ?? ''); setBody(t?.htmlContent ?? defs[n]?.body ?? ''); setActive(t?.isActive ?? true) }
  const save = async () => { const r = await fetch('/api/email-templates', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, subject, htmlContent: body, isActive: active }) }); const d = await r.json(); setMsg(r.ok ? 'Template saved.' : d.error); if (r.ok) setSaved((x) => ({ ...x, [name]: { subject, htmlContent: body, isActive: active } })) }
  if (!Object.keys(defs).length) return null
  return (<section className="max-w-2xl space-y-3 border-t pt-6"><h2 className="text-lg font-medium">Email templates</h2><p className="text-sm text-muted-foreground">Emails are only sent when SMTP is configured and the program has automatic emails enabled. Placeholders: {'{{name}} {{reference}} {{program}} {{reason}} {{link}}'}.</p>
    <select aria-label="Template" className="rounded-md border px-3 py-2 text-sm" value={name} onChange={(e) => pick(e.target.value)}><option value="">Choose a template…</option>{Object.entries(defs).map(([k, v]) => <option key={k} value={k}>{v.label}{saved[k] ? ' (customised)' : ''}</option>)}</select>
    {name && <div className="space-y-2"><input aria-label="Subject" className="w-full rounded-md border px-3 py-2 text-sm" value={subject} onChange={(e) => setSubject(e.target.value)} /><textarea aria-label="Body" rows={8} className="w-full rounded-md border px-3 py-2 text-sm" value={body} onChange={(e) => setBody(e.target.value)} /><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Send this email</label><Button size="sm" onClick={save}>Save template</Button></div>}
    {msg && <p role="status" className="text-sm">{msg}</p>}</section>)
}

export default function NotificationsPage() {
  const [rows, setRows] = useState<N[]>([]); const [err, setErr] = useState('')
  const load = useCallback(async () => { const r = await fetch('/api/notifications'); const d = await r.json(); if (r.ok) setRows(d.notifications); else setErr(d.error) }, [])
  useEffect(() => { load() }, [load])
  const markAll = async () => { await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: rows.filter((r) => !r.isRead).map((r) => r.id) }) }); load() }
  return (
    <div className="space-y-4 p-6"><div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Notifications</h1><Button size="sm" variant="outline" onClick={markAll} disabled={!rows.some((r) => !r.isRead)}>Mark all read</Button></div>
      {err && <p role="alert" className="text-red-700">{err}</p>}
      {rows.length === 0 ? <p className="text-muted-foreground">Nothing yet.</p> : <ul className="divide-y border-y text-sm">{rows.map((n) => (
        <li key={n.id} className={`py-3 ${n.isRead ? 'text-muted-foreground' : ''}`}><strong>{n.title}</strong> — {n.message}<div className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}{n.link && <> · <Link className="underline" href={n.link}>Open</Link></>}</div></li>))}</ul>}
      <Templates />
    </div>
  )
}
