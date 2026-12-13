'use client'

import { useCallback, useEffect, useState } from 'react'

type M = { id: string; originalName: string; mimeType: string; fileSize: number; category: string | null; altText: string | null; isPrivate: boolean; uploadedAt: string }
const CATS = ['Logo', 'Program banner', 'Gallery', 'Article image', 'Document', 'Other']

export default function MediaPage() {
  const [items, setItems] = useState<M[]>([]); const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [priv, setPriv] = useState(false); const [upCat, setUpCat] = useState('Other')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null); const [usage, setUsage] = useState<{ id: string; list: string[] } | null>(null)
  const load = useCallback(async () => { const r = await fetch(`/api/media?${new URLSearchParams({ ...(q && { q }), ...(cat && { category: cat }) })}`); const d = await r.json(); if (r.ok) setItems(d.media); else setMsg({ ok: false, text: d.error }) }, [q, cat])
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])

  const upload = async (files: File[]) => { for (const file of files) { const fd = new FormData(); fd.append('file', file); fd.append('private', priv ? '1' : '0'); fd.append('category', upCat); const r = await fetch('/api/media', { method: 'POST', body: fd }); const d = await r.json(); setMsg({ ok: r.ok, text: r.ok ? `Uploaded ${file.name}` : `${file.name}: ${d.error}` }) } load() }
  const rename = async (m: M) => { const name = window.prompt('New file name', m.originalName); if (!name) return; const r = await fetch(`/api/media/${m.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ originalName: name }) }); setMsg({ ok: r.ok, text: r.ok ? 'Renamed' : (await r.json()).error }); load() }
  const recat = async (m: M, category: string) => { await fetch(`/api/media/${m.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ category }) }); load() }
  const del = async (m: M) => { if (!confirm(`Delete “${m.originalName}”?`)) return; const r = await fetch(`/api/media/${m.id}`, { method: 'DELETE' }); const d = await r.json(); setMsg({ ok: r.ok, text: r.ok ? 'Deleted' : d.error }); if (r.ok) load() }
  const showUsage = async (m: M) => { const r = await fetch(`/api/media/${m.id}/usage`); const d = await r.json(); setUsage({ id: m.id, list: d.usage ?? [] }) }
  const copy = async (m: M) => { const u = `${location.origin}/api/media/${m.id}/file`; await navigator.clipboard.writeText(u); setMsg({ ok: true, text: `Copied ${u}` }) }
  const cls = 'rounded-md border px-3 py-2 text-sm'
  return (
    <div className="space-y-4 p-6"><h1 className="text-2xl font-semibold">Media library</h1>
      <p className="text-sm text-muted-foreground">JPG, PNG, WEBP or PDF up to 5 MB, stored in object storage. Private files are never served publicly. Files in use cannot be deleted.</p>
      <div className="flex flex-wrap items-end gap-3"><label className="text-sm">Upload<br /><input type="file" multiple aria-label="Upload files" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => { upload(Array.from(e.target.files ?? [])); e.target.value = '' }} /></label>
        <label className="text-sm">Category<br /><select className={cls} value={upCat} onChange={(e) => setUpCat(e.target.value)}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label><label className="text-sm"><input type="checkbox" checked={priv} onChange={(e) => setPriv(e.target.checked)} /> Private</label>
        <input aria-label="Search media" placeholder="Search files" className={cls} value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Filter category" className={cls} value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      {items.length === 0 ? <p className="text-muted-foreground">No media found.</p> : (
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">{items.map((m) => (
          <li key={m.id} className="text-sm">{!m.isPrivate && m.mimeType.startsWith('image/')
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={`/api/media/${m.id}/file`} alt={m.altText ?? m.originalName} className="aspect-square w-full rounded border object-cover" /> : <div className="flex aspect-square items-center justify-center rounded border bg-slate-50">{m.isPrivate ? 'Private' : 'PDF'}</div>}
            <p className="mt-1 truncate font-medium">{m.originalName}</p><p className="text-xs text-muted-foreground">{(m.fileSize / 1024).toFixed(0)} KB</p>
            <select aria-label={`Category of ${m.originalName}`} className="mt-1 w-full rounded border px-1 py-0.5 text-xs" value={m.category ?? ''} onChange={(e) => recat(m, e.target.value)}><option value="">Uncategorized</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
            <div className="mt-1 flex flex-wrap gap-2 text-xs">{!m.isPrivate && <button className="underline" onClick={() => copy(m)}>Copy URL</button>}<button className="underline" onClick={() => rename(m)}>Rename</button><button className="underline" onClick={() => showUsage(m)}>Usage</button><button className="text-red-700 underline" onClick={() => del(m)}>Delete</button></div>
            {usage?.id === m.id && <p className="mt-1 rounded bg-slate-50 p-1 text-xs">{usage.list.length ? usage.list.join('; ') : 'Not used anywhere.'}</p>}</li>))}</ul>)}
    </div>
  )
}
