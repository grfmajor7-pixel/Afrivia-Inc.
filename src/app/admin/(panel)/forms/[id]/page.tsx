'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import QRCode from 'qrcode'
import { Button } from '@/components/ui/button'
import { FieldInput } from '@/components/forms/field-input'
import { isVisible, type FieldDef, type FieldType, type Answers } from '@/lib/forms/engine'

type BSection = { id?: string; key: string; title: string; description: string; fields: FieldDef[] }
type Meta = { name: string; formType: string; programId: string | null; confirmationMessage: string; submissionLimit: string; openDate: string; closeDate: string; status: string; slug: string; version: number; submissions: number }

const PALETTE: { group: string; items: [FieldType, string][] }[] = [
  { group: 'Basic', items: [['short_text', 'Short text'], ['long_text', 'Long text'], ['email', 'Email'], ['phone', 'Phone number'], ['number', 'Number'], ['date', 'Date'], ['time', 'Time'], ['dropdown', 'Dropdown'], ['radio', 'Single choice'], ['checkbox_group', 'Multi-select'], ['yes_no', 'Yes / No'], ['url', 'URL']] },
  { group: 'Advanced', items: [['file', 'File upload'], ['image_upload', 'Image upload'], ['multi_file', 'Multiple documents'], ['address', 'Address'], ['country', 'Country'], ['currency', 'Currency'], ['signature', 'Signature (typed)'], ['consent', 'Consent / declaration'], ['heading', 'Section heading'], ['description', 'Descriptive text']] },
]
const LABELS = Object.fromEntries(PALETTE.flatMap((g) => g.items))
const CHOICE: FieldType[] = ['dropdown', 'radio', 'checkbox_group']
const TEXTY: FieldType[] = ['short_text', 'long_text']
const nid = () => `f${Math.random().toString(36).slice(2, 12)}`
const skey = () => Math.random().toString(36).slice(2, 8)

function newField(type: FieldType): FieldDef {
  return { id: nid(), type, label: LABELS[type] ?? 'Field', required: false, ...(CHOICE.includes(type) ? { options: ['Option 1', 'Option 2'] } : {}), ...(type === 'currency' ? { options: ['USD'] } : {}) }
}

export default function FormBuilderPage() {
  const { id } = useParams<{ id: string }>()
  const [meta, setMeta] = useState<Meta | null>(null)
  const [sections, setSections] = useState<BSection[]>([])
  const [sel, setSel] = useState<{ s: number; f: number } | null>(null)
  const [tab, setTab] = useState<'build' | 'preview' | 'settings' | 'share'>('build')
  const [device, setDevice] = useState<'desktop' | 'mobile'>('mobile')
  const [programs, setPrograms] = useState<{ id: string; title: string }[]>([])
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [previewAnswers, setPreviewAnswers] = useState<Answers>({})
  const [qr, setQr] = useState('')
  const [utm, setUtm] = useState({ source: 'whatsapp', campaign: '' })
  const drag = useRef<{ s: number; f: number } | null>(null)
  const origin = typeof window !== 'undefined' ? window.location.origin : ''

  const load = useCallback(async () => {
    const r = await fetch(`/api/forms/${id}`); const d = await r.json()
    if (!r.ok) return setMsg({ ok: false, text: d.error })
    const f = d.form
    setMeta({ name: f.name, formType: f.formType, programId: f.programId, confirmationMessage: f.confirmationMessage, submissionLimit: f.submissionLimit?.toString() ?? '', openDate: f.openDate?.slice(0, 10) ?? '', closeDate: f.closeDate?.slice(0, 10) ?? '', status: f.status, slug: f.slug, version: f.version, submissions: f._count.submissions })
    const j = (x: string | null) => { try { return x ? JSON.parse(x) : null } catch { return null } }
    setSections(f.sections.map((s: any) => ({ id: s.id, key: s.id, title: s.title ?? '', description: s.description ?? '', fields: s.fields.map((x: any): FieldDef => ({ id: x.id, type: x.fieldType, systemKey: x.systemKey, label: x.label, description: x.description, placeholder: x.placeholder, required: x.isRequired, characterLimit: x.characterLimit, options: j(x.options) ?? undefined, condition: j(x.conditionalLogic), pattern: x.validationRule })) })))
    setDirty(false)
  }, [id])
  useEffect(() => { load(); fetch('/api/programs').then((r) => (r.ok ? r.json() : { programs: [] })).then((d) => setPrograms(d.programs ?? [])) }, [load])

  const url = meta ? `${origin}/apply/${meta.slug}` : ''
  const shareUrl = useMemo(() => url + (utm.campaign || utm.source ? `?${new URLSearchParams({ ...(utm.source && { utm_source: utm.source }), ...(utm.campaign && { utm_campaign: utm.campaign }) })}` : ''), [url, utm])
  useEffect(() => { if (tab === 'share' && url) QRCode.toDataURL(shareUrl, { width: 640, margin: 2 }).then(setQr) }, [tab, shareUrl, url])

  const edit = (fn: (s: BSection[]) => BSection[]) => { setSections((cur) => fn(structuredClone(cur))); setDirty(true) }
  const allFields = sections.flatMap((s) => s.fields)
  const selected = sel ? sections[sel.s]?.fields[sel.f] : null
  const updateField = (patch: Partial<FieldDef>) => sel && edit((s) => { const f = s[sel.s].fields[sel.f]; Object.assign(f, patch); if (patch.systemKey) s.forEach((x) => x.fields.forEach((y) => { if (y.id !== f.id && y.systemKey === patch.systemKey) y.systemKey = null })); return s })
  const addField = (type: FieldType) => { const si = sel?.s ?? sections.length - 1; if (si < 0) return; edit((s) => { s[si].fields.push(newField(type)); return s }); setSel({ s: si, f: sections[si].fields.length }) }
  const moveField = (from: { s: number; f: number }, to: { s: number; f: number }) => edit((s) => { const [x] = s[from.s].fields.splice(from.f, 1); const idx = from.s === to.s && from.f < to.f ? to.f - 1 : to.f; s[to.s].fields.splice(Math.max(0, idx), 0, x); return s })
  const removeField = (si: number, fi: number) => { edit((s) => { s[si].fields.splice(fi, 1); return s }); setSel(null) }
  const nudge = (si: number, fi: number, d: -1 | 1) => { const t = fi + d; if (t < 0 || t >= sections[si].fields.length) return; moveField({ s: si, f: fi }, { s: si, f: d === 1 ? t + 1 : t }); setSel({ s: si, f: t }) }

  const save = async () => {
    if (!meta) return false
    for (const f of allFields) {
      if (!f.label.trim()) { setMsg({ ok: false, text: 'Every field needs a label.' }); return false }
      if (CHOICE.includes(f.type) && !(f.options && f.options.filter(Boolean).length)) { setMsg({ ok: false, text: `“${f.label}” needs at least one option.` }); return false }
    }
    setSaving(true); setMsg(null)
    const body = {
      name: meta.name, formType: meta.formType, programId: meta.programId, confirmationMessage: meta.confirmationMessage,
      submissionLimit: meta.submissionLimit ? Number(meta.submissionLimit) : null, openDate: meta.openDate || null, closeDate: meta.closeDate || null,
      structure: { sections: sections.map((s) => ({ id: s.id, title: s.title || null, description: s.description || null, fields: s.fields.map((f) => ({ id: f.id, type: f.type, systemKey: f.systemKey ?? null, label: f.label, description: f.description || null, placeholder: f.placeholder || null, required: f.required, characterLimit: f.characterLimit || null, options: f.options?.filter(Boolean), condition: f.condition ?? null, pattern: f.pattern || null })) })) },
    }
    const r = await fetch(`/api/forms/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const d = await r.json(); setSaving(false)
    if (!r.ok) { setMsg({ ok: false, text: Array.isArray(d.details) ? d.details.map((x: any) => `${x.path}: ${x.message}`).join(' · ') : d.error }); return false }
    setMsg({ ok: true, text: meta.submissions ? `Saved as version ${meta.version + 1}. Existing submissions keep the version they were made with.` : 'Saved.' }); await load(); return true
  }
  const setStatus = async (status: string) => {
    if (dirty && !(await save())) return
    const r = await fetch(`/api/forms/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }); const d = await r.json()
    setMsg(r.ok ? { ok: true, text: status === 'Published' ? 'Published. Your public link is ready on the Share tab.' : `Form is now ${status}.` } : { ok: false, text: `${d.error}${d.details?.problems ? ': ' + d.details.problems.join('; ') : ''}` }); if (r.ok) load()
  }

  if (!meta) return <p role="status" className="p-6">{msg ? msg.text : 'Loading…'}</p>
  const priorFields = (si: number, fi: number) => sections.flatMap((s, a) => s.fields.map((f, b) => ({ f, a, b }))).filter(({ a, b }) => a < si || (a === si && b < fi)).map((x) => x.f).filter((f) => !['heading', 'description', 'file', 'image_upload', 'multi_file', 'address'].includes(f.type))
  const cls = 'w-full rounded-md border px-2 py-1.5 text-sm'

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><Link href="/admin/forms" className="text-sm underline">← Forms</Link><h1 className="text-xl font-semibold">{meta.name} <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 align-middle text-xs font-normal">{meta.status}</span></h1>
          <p className="text-xs text-muted-foreground">{meta.formType} · v{meta.version} · {meta.submissions} submission(s){dirty && ' · unsaved changes'}</p></div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={save} disabled={saving || !dirty}>{saving ? 'Saving…' : 'Save'}</Button>
          {meta.status !== 'Published' ? <Button variant="outline" onClick={() => setStatus('Published')}>Publish</Button> : <Button variant="outline" onClick={() => setStatus('Draft')}>Unpublish</Button>}
          {meta.status !== 'Archived' && <Button variant="outline" onClick={() => setStatus('Archived')}>Archive</Button>}
        </div>
      </div>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      {meta.submissions > 0 && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">This form already has submissions. Saving structural changes creates a new version; earlier submissions are not altered.</p>}
      <div role="tablist" className="flex gap-1 border-b">{(['build', 'preview', 'settings', 'share'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm capitalize ${tab === t ? 'border-b-2 border-emerald-700 font-medium' : 'text-muted-foreground'}`}>{t}</button>)}</div>

      {tab === 'build' && (
        <div className="grid gap-6 lg:grid-cols-[200px_1fr_300px]">
          <aside aria-label="Field types" className="space-y-4 text-sm">{PALETTE.map((g) => <div key={g.group}><p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">{g.group}</p><div className="flex flex-wrap gap-1 lg:block lg:space-y-1">{g.items.map(([t, l]) => <button key={t} onClick={() => addField(t)} className="rounded border px-2 py-1 text-left hover:bg-muted lg:block lg:w-full">+ {l}</button>)}</div></div>)}
            <p className="text-xs text-muted-foreground">Payment and availability steps are added automatically from the program’s settings.</p></aside>
          <section aria-label="Form canvas" className="space-y-6">
            {sections.map((sec, si) => (
              <div key={sec.key} className="rounded-md border p-3" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (drag.current) moveField(drag.current, { s: si, f: sec.fields.length }); drag.current = null }}>
                <div className="mb-3 flex items-center gap-2"><span className="text-xs font-semibold text-muted-foreground">Page {si + 1}</span>
                  <input aria-label={`Page ${si + 1} title`} placeholder="Page title (shown as the step name)" className={cls} value={sec.title} onChange={(e) => edit((s) => { s[si].title = e.target.value; return s })} />
                  {sections.length > 1 && <button className="text-xs underline" onClick={() => { if (!sec.fields.length || confirm('Delete this page and its fields?')) { edit((s) => { s.splice(si, 1); return s }); setSel(null) } }}>Delete page</button>}</div>
                {sec.fields.length === 0 && <p className="rounded border border-dashed p-4 text-center text-sm text-muted-foreground">Empty page. Add a field from the left or drop one here.</p>}
                <ul className="space-y-1.5">{sec.fields.map((f, fi) => (
                  <li key={f.id} draggable onDragStart={() => (drag.current = { s: si, f: fi })} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); if (drag.current) moveField(drag.current, { s: si, f: fi }); drag.current = null }}
                    className={`flex cursor-grab items-center gap-2 rounded border bg-white p-2 text-sm ${sel?.s === si && sel.f === fi ? 'border-emerald-700 ring-1 ring-emerald-700' : ''}`}>
                    <button className="flex-1 text-left" onClick={() => setSel({ s: si, f: fi })}><span className="font-medium">{f.label}</span>{f.required && <span className="text-red-600"> *</span>}<span className="ml-2 text-xs text-muted-foreground">{LABELS[f.type]}{f.condition ? ' · conditional' : ''}{f.systemKey ? ` · ${f.systemKey.replace('applicant_', 'applicant ')}` : ''}</span></button>
                    <button aria-label="Move up" className="px-1" onClick={() => nudge(si, fi, -1)}>↑</button><button aria-label="Move down" className="px-1" onClick={() => nudge(si, fi, 1)}>↓</button>
                    <button aria-label={`Delete ${f.label}`} className="px-1 text-red-700" onClick={() => removeField(si, fi)}>✕</button></li>))}</ul>
              </div>))}
            <Button variant="outline" onClick={() => { edit((s) => { s.push({ key: skey(), title: '', description: '', fields: [] }); return s }); setSel(null) }}>+ Add page (multi-step)</Button>
          </section>
          <aside aria-label="Field settings" className="space-y-3 text-sm">
            {!selected ? <p className="text-muted-foreground">Select a field to edit its settings.</p> : (<>
              <h2 className="font-medium">{LABELS[selected.type]}</h2>
              <label className="block">Label<input className={cls} value={selected.label} onChange={(e) => updateField({ label: e.target.value })} /></label>
              {!['heading', 'description'].includes(selected.type) && <>
                <label className="block">Help text<input className={cls} value={selected.description ?? ''} onChange={(e) => updateField({ description: e.target.value })} /></label>
                {['short_text', 'long_text', 'email', 'phone', 'number', 'url', 'signature', 'currency'].includes(selected.type) && <label className="block">Placeholder<input className={cls} value={selected.placeholder ?? ''} onChange={(e) => updateField({ placeholder: e.target.value })} /></label>}
                <label className="flex items-center gap-2"><input type="checkbox" checked={selected.required} onChange={(e) => updateField({ required: e.target.checked })} /> Required</label>
                {TEXTY.includes(selected.type) && <>
                  <label className="block">Character limit<input type="number" min={1} className={cls} value={selected.characterLimit ?? ''} onChange={(e) => updateField({ characterLimit: e.target.value ? Number(e.target.value) : null })} /></label>
                  <label className="block">Validation pattern (regex, optional)<input className={`${cls} font-mono`} value={selected.pattern ?? ''} onChange={(e) => updateField({ pattern: e.target.value })} /></label></>}
                {CHOICE.includes(selected.type) && <label className="block">Options (one per line)<textarea rows={5} className={cls} value={(selected.options ?? []).join('\n')} onChange={(e) => updateField({ options: e.target.value.split('\n') })} /></label>}
                {selected.type === 'currency' && <label className="block">Currency code<input className={cls} maxLength={3} value={selected.options?.[0] ?? 'USD'} onChange={(e) => updateField({ options: [e.target.value.toUpperCase()] })} /></label>}
                {['short_text', 'email', 'phone'].includes(selected.type) && <label className="block">Saves as applicant’s…<select className={cls} value={selected.systemKey ?? ''} onChange={(e) => updateField({ systemKey: (e.target.value || null) as FieldDef['systemKey'] })}>
                  <option value="">(none)</option><option value="applicant_name">Name (required to publish)</option><option value="applicant_email">Email (required to publish)</option><option value="applicant_phone">Phone</option></select></label>}
              </>}
              <fieldset className="space-y-2 rounded border p-2"><legend className="px-1 text-xs font-semibold">Conditional logic</legend>
                {!selected.condition ? <button className="underline" onClick={() => { const p = priorFields(sel!.s, sel!.f)[0]; if (p) updateField({ condition: { fieldId: p.id, op: 'equals', value: p.options?.[0] ?? '', effect: 'show' } }); else setMsg({ ok: false, text: 'Add a question above this one first; conditions can only depend on earlier questions.' }) }}>+ Add condition</button> : (<>
                  <select aria-label="Effect" className={cls} value={selected.condition.effect ?? 'show'} onChange={(e) => updateField({ condition: { ...selected.condition!, effect: e.target.value as 'show' | 'require' } })}><option value="show">Show this field only when…</option><option value="require">Require this field only when…</option></select>
                  <select aria-label="Depends on" className={cls} value={selected.condition.fieldId} onChange={(e) => updateField({ condition: { ...selected.condition!, fieldId: e.target.value, value: '' } })}>{priorFields(sel!.s, sel!.f).map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select>
                  <select aria-label="Operator" className={cls} value={selected.condition.op} onChange={(e) => updateField({ condition: { ...selected.condition!, op: e.target.value as 'equals', value: e.target.value === 'in' ? [] : '' } })}><option value="equals">is</option><option value="not_equals">is not</option><option value="contains">includes</option><option value="in">is one of</option></select>
                  {(() => { const src = allFields.find((x) => x.id === selected.condition!.fieldId); const opts = src?.type === 'yes_no' ? ['Yes', 'No'] : src?.options
                    if (selected.condition!.op === 'in') return <input aria-label="Values" className={cls} placeholder="Comma-separated values" value={(selected.condition!.value as string[]).join(', ')} onChange={(e) => updateField({ condition: { ...selected.condition!, value: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) } })} />
                    return opts?.length ? <select aria-label="Value" className={cls} value={String(selected.condition!.value)} onChange={(e) => updateField({ condition: { ...selected.condition!, value: e.target.value } })}><option value="">Choose…</option>{opts.map((o) => <option key={o}>{o}</option>)}</select> : <input aria-label="Value" className={cls} value={String(selected.condition!.value)} onChange={(e) => updateField({ condition: { ...selected.condition!, value: e.target.value } })} /> })()}
                  <button className="text-xs underline" onClick={() => updateField({ condition: null })}>Remove condition</button></>)}
              </fieldset>
            </>)}
          </aside>
        </div>)}

      {tab === 'preview' && (
        <div className="space-y-3"><div className="flex gap-2"><Button size="sm" variant={device === 'mobile' ? 'default' : 'outline'} onClick={() => setDevice('mobile')}>Mobile</Button><Button size="sm" variant={device === 'desktop' ? 'default' : 'outline'} onClick={() => setDevice('desktop')}>Desktop</Button>
          {meta.status === 'Published' && <a className="ml-auto text-sm underline" href={`/apply/${meta.slug}`} target="_blank" rel="noreferrer">Open live page</a>}</div>
          <div className={`mx-auto rounded-xl border bg-white p-5 shadow-sm ${device === 'mobile' ? 'max-w-[390px]' : 'max-w-3xl'}`}>
            {sections.map((sec, si) => <div key={sec.key} className="mb-8 space-y-4"><h3 className="border-b pb-1 text-sm font-semibold text-emerald-800">Step {si + 1}: {sec.title || `Part ${si + 1}`}</h3>
              {sec.fields.filter((f) => isVisible(f, previewAnswers)).map((f) => <FieldInput key={f.id} f={f} idPrefix="pv" value={previewAnswers[f.id]} onChange={(v) => setPreviewAnswers((a) => ({ ...a, [f.id]: v }))} onUpload={() => setMsg({ ok: true, text: 'Uploads are disabled in preview.' })} />)}</div>)}
            <p className="text-xs text-muted-foreground">Preview only. Conditional fields react to your answers. Nothing is submitted.</p></div></div>)}

      {tab === 'settings' && (
        <div className="max-w-xl space-y-3 text-sm">
          <label className="block">Form name<input className={cls} value={meta.name} onChange={(e) => { setMeta({ ...meta, name: e.target.value }); setDirty(true) }} /></label>
          <label className="block">Type<select className={cls} value={meta.formType} onChange={(e) => { setMeta({ ...meta, formType: e.target.value }); setDirty(true) }}>{['Registration', 'Application', 'Inquiry'].map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="block">Associated program<select className={cls} value={meta.programId ?? ''} onChange={(e) => { setMeta({ ...meta, programId: e.target.value || null }); setDirty(true) }}><option value="">None</option>{programs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
          <label className="block">Confirmation message<textarea rows={3} className={cls} value={meta.confirmationMessage} onChange={(e) => { setMeta({ ...meta, confirmationMessage: e.target.value }); setDirty(true) }} /></label>
          <div className="grid grid-cols-3 gap-3"><label>Submission limit<input type="number" min={1} className={cls} value={meta.submissionLimit} onChange={(e) => { setMeta({ ...meta, submissionLimit: e.target.value }); setDirty(true) }} /></label>
            <label>Opens<input type="date" className={cls} value={meta.openDate} onChange={(e) => { setMeta({ ...meta, openDate: e.target.value }); setDirty(true) }} /></label><label>Closes<input type="date" className={cls} value={meta.closeDate} onChange={(e) => { setMeta({ ...meta, closeDate: e.target.value }); setDirty(true) }} /></label></div>
          <p className="text-xs text-muted-foreground">If the form is linked to a program with payment, the program’s confirmation wording for pending verification takes precedence.</p></div>)}

      {tab === 'share' && (
        <div className="max-w-xl space-y-4 text-sm">
          {meta.status !== 'Published' && <p className="rounded-md bg-amber-50 p-3 text-amber-900">This form is not published, so the link below will show “not available” until you publish it.</p>}
          <div className="grid grid-cols-2 gap-3"><label>Source<input className={cls} value={utm.source} onChange={(e) => setUtm({ ...utm, source: e.target.value })} /></label><label>Campaign name<input className={cls} placeholder="e.g. jan-intake" value={utm.campaign} onChange={(e) => setUtm({ ...utm, campaign: e.target.value })} /></label></div>
          <input readOnly aria-label="Application link" className={`${cls} font-mono`} value={shareUrl} onFocus={(e) => e.target.select()} />
          <div className="flex flex-wrap gap-3">
            <Button size="sm" onClick={async () => { await navigator.clipboard.writeText(shareUrl); setMsg({ ok: true, text: 'Link copied.' }) }}>Copy link</Button>
            <a className="rounded-md border px-3 py-1.5" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Apply here: ${shareUrl}`)}`}>Share on WhatsApp</a>
            <a className="rounded-md border px-3 py-1.5" href={`mailto:?subject=${encodeURIComponent(meta.name)}&body=${encodeURIComponent(shareUrl)}`}>Share by email</a></div>
          {qr && <div><img src={qr} alt="QR code for the application link" className="w-48" /><a className="underline" href={qr} download={`${meta.slug}-qr.png`}>Download QR code (print-ready, 640 px)</a></div>}
          <div><p className="mb-1 font-medium">Embed on another website</p><textarea readOnly rows={3} className={`${cls} font-mono text-xs`} value={`<iframe src="${origin}/embed/${meta.slug}" title="${meta.name}" width="100%" height="900" style="border:0"></iframe>`} onFocus={(e) => e.target.select()} /></div>
        </div>)}
    </div>
  )
}
