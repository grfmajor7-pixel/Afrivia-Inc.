'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

type Program = { id: string; title: string; slug: string; status: string; faqs: { question: string; answer: string }[]; media: { url: string; caption: string | null; mediaType: string }[]; forms: { id: string; name: string; slug: string; status: string; formType: string }[]; paymentMethods: { paymentMethod: { name: string } }[] }
type Tab = 'application' | 'faqs' | 'gallery'

export default function ProgramManagePage() {
  const { id } = useParams<{ id: string }>()
  const [p, setP] = useState<Program | null>(null); const [tab, setTab] = useState<Tab>('application')
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>([]); const [gallery, setGallery] = useState<{ url: string; caption: string }[]>([])
  const [unlinked, setUnlinked] = useState<{ id: string; name: string }[]>([]); const [pick, setPick] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const load = useCallback(async () => {
    const r = await fetch(`/api/programs/${id}`); const d = await r.json(); if (!r.ok) return setMsg({ ok: false, text: d.error })
    setP(d.program); setFaqs(d.program.faqs.map((f: any) => ({ question: f.question, answer: f.answer }))); setGallery(d.program.media.filter((m: any) => m.mediaType === 'gallery').map((m: any) => ({ url: m.url, caption: m.caption ?? '' })))
    const u = await fetch(`/api/programs/${id}/forms`); if (u.ok) setUnlinked((await u.json()).unlinked)
  }, [id])
  useEffect(() => { load() }, [load])

  const put = async (path: string, body: unknown, ok: string) => { const r = await fetch(`/api/programs/${id}/${path}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); const d = await r.json(); setMsg({ ok: r.ok, text: r.ok ? ok : d.error }); if (r.ok) load() }
  if (!p) return <p role="status" className="p-6">{msg?.text ?? 'Loading…'}</p>
  const cls = 'w-full rounded-md border px-3 py-2 text-sm'
  return (
    <div className="max-w-3xl space-y-5 p-6">
      <Link href="/admin/programs" className="text-sm underline">← Programs</Link>
      <div><h1 className="text-2xl font-semibold">{p.title}</h1><p className="text-sm text-muted-foreground">{p.status} · <Link className="underline" href={`/programs/${p.slug}`} target="_blank">Preview public page</Link> (staff can preview drafts) · <Link className="underline" href="/admin/scheduling">Scheduling</Link> · <Link className="underline" href="/admin/finance/methods">Payment methods ({p.paymentMethods.map((m) => m.paymentMethod.name).join(', ') || 'none assigned'})</Link></p></div>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      <div role="tablist" className="flex gap-1 border-b">{([['application', 'Application forms'], ['faqs', 'FAQs'], ['gallery', 'Gallery']] as [Tab, string][]).map(([t, l]) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm ${tab === t ? 'border-b-2 border-emerald-700 font-medium' : 'text-muted-foreground'}`}>{l}</button>)}</div>

      {tab === 'application' && (<div className="space-y-4 text-sm">
        <p className="text-muted-foreground">Forms attached to this program. The first <em>published</em> form is used by the “Apply now” button. Each form belongs to one program, so edits never affect other programs.</p>
        {p.forms.length === 0 ? <p>No forms attached yet.</p> : <ul className="divide-y border-y">{p.forms.map((f) => <li key={f.id} className="flex items-center justify-between gap-3 py-2"><span><Link className="font-medium underline" href={`/admin/forms/${f.id}`}>{f.name}</Link> <span className="text-muted-foreground">· {f.formType} · {f.status} · /apply/{f.slug}</span></span><button className="underline" onClick={() => put('forms', { formId: f.id, attach: false }, 'Form detached')}>Detach</button></li>)}</ul>}
        <div className="flex flex-wrap items-center gap-2"><select aria-label="Existing form" className={`${cls} max-w-xs`} value={pick} onChange={(e) => setPick(e.target.value)}><option value="">Attach an existing unattached form…</option>{unlinked.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select><Button size="sm" disabled={!pick} onClick={() => put('forms', { formId: pick, attach: true }, 'Form attached')}>Attach</Button><Link className="underline" href="/admin/forms">Create a new form →</Link></div></div>)}

      {tab === 'faqs' && (<div className="space-y-4">
        {faqs.map((f, i) => <div key={i} className="space-y-2 rounded-md border p-3"><input aria-label={`Question ${i + 1}`} className={cls} placeholder="Question" value={f.question} onChange={(e) => setFaqs(faqs.map((x, k) => (k === i ? { ...x, question: e.target.value } : x)))} /><textarea aria-label={`Answer ${i + 1}`} rows={3} className={cls} placeholder="Answer" value={f.answer} onChange={(e) => setFaqs(faqs.map((x, k) => (k === i ? { ...x, answer: e.target.value } : x)))} /><button className="text-sm underline" onClick={() => setFaqs(faqs.filter((_, k) => k !== i))}>Remove</button></div>)}
        <div className="flex gap-2"><Button variant="outline" onClick={() => setFaqs([...faqs, { question: '', answer: '' }])}>+ Add FAQ</Button><Button onClick={() => put('faqs', { faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()) }, 'FAQs saved')}>Save FAQs</Button></div></div>)}

      {tab === 'gallery' && (<div className="space-y-4">
        <p className="text-sm text-muted-foreground">Add image URLs from the Media Library (public URL, e.g. <code>/api/media/&lt;id&gt;/file</code>).</p>
        {gallery.map((g, i) => <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2"><input aria-label={`Image URL ${i + 1}`} className={cls} placeholder="Image URL" value={g.url} onChange={(e) => setGallery(gallery.map((x, k) => (k === i ? { ...x, url: e.target.value } : x)))} /><input aria-label={`Caption ${i + 1}`} className={cls} placeholder="Caption (optional)" value={g.caption} onChange={(e) => setGallery(gallery.map((x, k) => (k === i ? { ...x, caption: e.target.value } : x)))} /><button className="text-sm underline" onClick={() => setGallery(gallery.filter((_, k) => k !== i))}>Remove</button></div>)}
        <div className="flex gap-2"><Button variant="outline" onClick={() => setGallery([...gallery, { url: '', caption: '' }])}>+ Add image</Button><Button onClick={() => put('gallery', { items: gallery.filter((g) => g.url.trim()).map((g) => ({ url: g.url.trim(), caption: g.caption || null })) }, 'Gallery saved')}>Save gallery</Button></div></div>)}
    </div>
  )
}
