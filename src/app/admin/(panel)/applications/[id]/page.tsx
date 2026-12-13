'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'

const STATUSES = ['Submitted', 'UnderReview', 'Shortlisted', 'Accepted', 'Rejected', 'Waitlisted', 'Withdrawn']
type App = {
  id: string; referenceNumber: string; applicantName: string; applicantEmail: string; applicantPhone: string | null; status: string; submittedAt: string; formVersion: number
  program: { title: string } | null; answers: { label: string; type: string; value: unknown }[]
  documents: { id: string; documentType: string; fileName: string; fileSize: number }[]
  notes: { id: string; note: string; createdAt: string }[]; statusHistory: { id: string; status: string; changedAt: string; notes: string | null }[]
  paymentSubmissions: { id: string; status: string; amount: number; currency: string; transactionId: string }[]
  assignee: { id: string; firstName: string | null; lastName: string | null; email: string } | null
  applicantAvailability: { id: string; availabilityOption: { label: string; optionType: string } }[]
}

export default function ApplicationDetail() {
  const { id } = useParams<{ id: string }>()
  const [app, setApp] = useState<App | null>(null)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')
  const [reviewers, setReviewers] = useState<{ id: string; firstName: string | null; lastName: string | null; email: string }[]>([])
  useEffect(() => { fetch(`/api/applications/${id}/assign`).then((r) => (r.ok ? r.json() : { reviewers: [] })).then((d) => setReviewers(d.reviewers ?? [])) }, [id])
  const assign = async (userId: string) => { const r = await fetch(`/api/applications/${id}/assign`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: userId || null }) }); setMsg(r.ok ? 'Assignment saved' : (await r.json()).error); if (r.ok) load() }

  const load = useCallback(async () => {
    const r = await fetch(`/api/applications/${id}`); const d = await r.json()
    if (!r.ok) setError(d.error); else setApp(d.application)
  }, [id])
  useEffect(() => { load() }, [load])

  const setStatus = async (status: string) => {
    setMsg('')
    const r = await fetch(`/api/applications/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    const d = await r.json(); const n = d.notified as string; setMsg(r.ok ? `Status changed to ${status}. ${n === 'sent' ? 'Applicant was emailed.' : n === 'skipped_no_provider' ? 'No email provider is configured, so the applicant was NOT emailed; contact them yourself.' : n === 'off' ? 'Automatic emails are off for this program; applicant not emailed.' : n === 'failed' ? 'Email failed; applicant NOT emailed.' : ''}` : d.error); if (r.ok) load()
  }
  const addNote = async () => {
    if (!note.trim()) return
    const r = await fetch(`/api/applications/${id}/notes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note }) })
    if (r.ok) { setNote(''); load() } else setMsg((await r.json()).error)
  }

  if (error) return <div className="p-6"><p role="alert" className="text-red-700">{error}</p><Link className="underline" href="/admin/applications">← Applications</Link></div>
  if (!app) return <p className="p-6" role="status">Loading…</p>
  const days = app.applicantAvailability.filter((a) => a.availabilityOption.optionType === 'weekday').map((a) => a.availabilityOption.label)
  const slots = app.applicantAvailability.filter((a) => a.availabilityOption.optionType === 'time_slot').map((a) => a.availabilityOption.label)

  return (
    <div className="max-w-4xl space-y-6 p-6">
      <Link className="text-sm underline" href="/admin/applications">← Applications</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">{app.applicantName}</h1><p className="font-mono text-sm text-muted-foreground">{app.referenceNumber} · {app.program?.title} · submitted {new Date(app.submittedAt).toLocaleString()} · form v{app.formVersion}</p></div>
        <Badge variant="outline">{app.status}</Badge>
      </div>
      {msg && <p role="status" className="rounded-md bg-slate-100 p-2 text-sm">{msg}</p>}

      <section><h2 className="mb-2 font-medium">Reviewer</h2><select aria-label="Assign reviewer" className="rounded-md border px-3 py-2 text-sm" value={app.assignee?.id ?? ''} onChange={(e) => assign(e.target.value)} disabled={reviewers.length === 0}><option value="">Unassigned</option>{reviewers.map((u) => <option key={u.id} value={u.id}>{`${u.firstName ?? ''} ${u.lastName ?? ''}`.trim() || u.email}</option>)}</select>{reviewers.length === 0 && <span className="ml-2 text-xs text-muted-foreground">(requires the applications.assign permission)</span>}</section>

      <section><h2 className="mb-2 font-medium">Change status</h2><div className="flex flex-wrap gap-2">{STATUSES.map((s) => <Button key={s} size="sm" variant={s === app.status ? 'default' : 'outline'} disabled={s === app.status} onClick={() => setStatus(s)}>{s}</Button>)}</div></section>

      <section><h2 className="mb-2 font-medium">Submitted answers</h2>
        <dl className="divide-y rounded-md border text-sm">{app.answers.map((a, i) => <div key={i} className="grid grid-cols-3 gap-2 p-3"><dt className="text-muted-foreground">{a.label}</dt><dd className="col-span-2 break-words">{Array.isArray(a.value) ? a.value.join(', ') : a.value === true ? 'Yes' : String(a.value)}</dd></div>)}</dl>
        <p className="mt-1 text-xs text-muted-foreground">Shown exactly as the applicant saw the form (version {app.formVersion}).</p></section>

      {(days.length > 0 || slots.length > 0) && <section><h2 className="mb-1 font-medium">Availability (preferences, not a confirmed schedule)</h2><p className="text-sm">Days: {days.join(', ') || '—'} · Times: {slots.join(', ') || '—'}</p></section>}

      {app.paymentSubmissions.length > 0 && <section><h2 className="mb-1 font-medium">Payment claims</h2><ul className="text-sm">{app.paymentSubmissions.map((ps) => <li key={ps.id}>{ps.currency} {ps.amount} claimed · ref {ps.transactionId} · <strong>{ps.status}</strong></li>)}</ul><Link className="text-sm underline" href="/admin/finance">Verify in Finance</Link></section>}

      {app.documents.length > 0 && <section><h2 className="mb-1 font-medium">Documents</h2><ul className="text-sm">{app.documents.map((d) => <li key={d.id}>{d.documentType}: {d.fileName} — <a className="underline" target="_blank" rel="noreferrer" href={`/api/applications/${app.id}/documents/${d.id}`}>Open</a> · <a className="underline" href={`/api/applications/${app.id}/documents/${d.id}?download=1`}>Download</a></li>)}</ul></section>}

      <section><h2 className="mb-2 font-medium">Internal notes</h2>
        <Textarea aria-label="New note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Visible to staff only" />
        <Button className="mt-2" size="sm" onClick={addNote}>Add note</Button>
        <ul className="mt-3 space-y-2 text-sm">{app.notes.map((n) => <li key={n.id} className="rounded border p-2">{n.note}<div className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</div></li>)}</ul></section>

      <section><h2 className="mb-2 font-medium">History</h2><ol className="space-y-1 text-sm">{app.statusHistory.map((h) => <li key={h.id}><span className="text-muted-foreground">{new Date(h.changedAt).toLocaleString()}</span> — {h.status}{h.notes ? ` (${h.notes})` : ''}</li>)}</ol></section>
    </div>
  )
}
