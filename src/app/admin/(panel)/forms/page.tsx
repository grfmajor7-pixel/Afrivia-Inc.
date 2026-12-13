'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import QRCode from 'qrcode'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type F = { id: string; name: string; slug: string; formType: string; status: string; version: number; program: { title: string } | null; _count: { submissions: number } }

export default function FormsPage() {
  const [forms, setForms] = useState<F[]>([])
  const [programs, setPrograms] = useState<{ id: string; title: string }[]>([])
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [qr, setQr] = useState<{ url: string; data: string } | null>(null)
  const [nf, setNf] = useState({ name: '', formType: 'Registration', programId: '', duplicateFromId: '' })
  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  const load = useCallback(async () => {
    const [f, p] = await Promise.all([fetch('/api/forms'), fetch('/api/programs')])
    if (f.ok) setForms((await f.json()).forms); else setMsg({ ok: false, text: (await f.json()).error })
    if (p.ok) setPrograms((await p.json()).programs)
  }, [])
  useEffect(() => { load() }, [load])

  const url = (f: F) => `${origin}/apply/${f.slug}`
  const patch = async (f: F, status: string) => {
    const r = await fetch(`/api/forms/${f.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    const d = await r.json()
    setMsg({ ok: r.ok, text: r.ok ? `Form ${status.toLowerCase()}` : `${d.error}${d.details?.problems ? ': ' + d.details.problems.join('; ') : ''}` }); if (r.ok) load()
  }
  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    const r = await fetch('/api/forms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: nf.name, formType: nf.formType, programId: nf.programId || null, duplicateFromId: nf.duplicateFromId || undefined }) })
    const d = await r.json(); setMsg({ ok: r.ok, text: r.ok ? `Created. Link (after publishing): ${origin}${d.publicUrl}` : d.error }); if (r.ok) { setNf({ name: '', formType: 'Registration', programId: '', duplicateFromId: '' }); load() }
  }
  const copy = async (f: F) => { await navigator.clipboard.writeText(url(f)); setMsg({ ok: true, text: `Copied ${url(f)}` }) }
  const showQr = async (f: F) => setQr({ url: url(f), data: await QRCode.toDataURL(url(f), { width: 512, margin: 2 }) })

  return (
    <div className="space-y-5 p-6">
      <h1 className="text-2xl font-semibold">Forms</h1>
      <p className="text-sm text-muted-foreground">Each form has its own public link that works on its own, so it can be shared directly (for example on WhatsApp). Editing a form that already has submissions creates a new version; past submissions keep the version they were made with. Open a form to edit its fields, logic, preview and sharing options.</p>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      <form onSubmit={create} className="flex flex-wrap gap-3">
        <input required aria-label="Form name" placeholder="New form name" className="rounded-md border px-3 py-2 text-sm" value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} />
        <select aria-label="Type" className="rounded-md border px-3 py-2 text-sm" value={nf.formType} onChange={(e) => setNf({ ...nf, formType: e.target.value })}>{['Registration', 'Application', 'Inquiry'].map((t) => <option key={t}>{t}</option>)}</select>
        <select aria-label="Program" className="rounded-md border px-3 py-2 text-sm" value={nf.programId} onChange={(e) => setNf({ ...nf, programId: e.target.value })}><option value="">No program</option>{programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
        <select aria-label="Start from" className="rounded-md border px-3 py-2 text-sm" value={nf.duplicateFromId} onChange={(e) => setNf({ ...nf, duplicateFromId: e.target.value })}><option value="">Blank</option>{forms.map((f) => <option key={f.id} value={f.id}>Duplicate: {f.name}</option>)}</select>
        <Button type="submit">Create form</Button>
      </form>
      <Table><TableHeader><TableRow><TableHead>Form</TableHead><TableHead>Program</TableHead><TableHead>Status</TableHead><TableHead>Submissions</TableHead><TableHead>Share</TableHead><TableHead>Publish</TableHead></TableRow></TableHeader>
        <TableBody>{forms.map((f) => (
          <TableRow key={f.id}>
            <TableCell><Link className="font-medium underline" href={`/admin/forms/${f.id}`}>{f.name}</Link><br /><span className="text-xs text-muted-foreground">{f.formType} · v{f.version} · /apply/{f.slug}</span></TableCell>
            <TableCell>{f.program?.title ?? '—'}</TableCell><TableCell><Badge variant="outline">{f.status}</Badge></TableCell><TableCell>{f._count.submissions}</TableCell>
            <TableCell><div className="flex flex-wrap gap-2 text-sm">
              <button className="underline" onClick={() => copy(f)}>Copy link</button>
              <a className="underline" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Apply here: ${url(f)}`)}`}>WhatsApp</a>
              <a className="underline" href={`mailto:?subject=${encodeURIComponent(f.name)}&body=${encodeURIComponent(url(f))}`}>Email</a>
              <button className="underline" onClick={() => showQr(f)}>QR</button>
              <Link className="underline" href={`/apply/${f.slug}`} target="_blank">Preview</Link></div></TableCell>
            <TableCell className="space-x-2 whitespace-nowrap">
              {f.status !== 'Published' ? <Button size="sm" onClick={() => patch(f, 'Published')}>Publish</Button> : <Button size="sm" variant="outline" onClick={() => patch(f, 'Draft')}>Unpublish</Button>}
              {f.status !== 'Archived' && <Button size="sm" variant="outline" onClick={() => patch(f, 'Archived')}>Archive</Button>}</TableCell>
          </TableRow>))}</TableBody></Table>
      {qr && <div className="max-w-xs space-y-2 rounded-md border p-4">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={qr.data} alt={`QR code for ${qr.url}`} className="w-full" /><p className="break-all text-xs">{qr.url}</p>
        <a className="underline text-sm" href={qr.data} download="afrivia-form-qr.png">Download QR</a> <button className="ml-3 text-sm underline" onClick={() => setQr(null)}>Close</button></div>}
    </div>
  )
}
