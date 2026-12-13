'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Text, inputCls, type Upload } from '@/components/forms/field-input'

type Info = { applicantName: string; program: string; currency: string; amountDue: number; reason: string | null; methods: { id: string; name: string; accountNumber: string; accountHolder: string | null; bankName: string | null; currency: string; instructions: string }[] }

function Inner() {
  const sp = useSearchParams()
  const [ref, setRef] = useState(sp.get('ref') ?? ''); const [email, setEmail] = useState('')
  const [info, setInfo] = useState<Info | null>(null); const [err, setErr] = useState(''); const [done, setDone] = useState('')
  const [p, setP] = useState({ methodId: '', amount: '', transactionId: '', paymentDate: '', paymentTime: '', declaration: false }); const [proof, setProof] = useState<Upload | null>(null); const [busy, setBusy] = useState(false)

  const lookup = async (e: React.FormEvent) => { e.preventDefault(); setErr(''); const r = await fetch(`/api/public/payments/resubmit?${new URLSearchParams({ ref, email })}`); const d = await r.json(); if (!r.ok) return setErr(d.error); setInfo(d); setP((x) => ({ ...x, amount: String(d.amountDue), methodId: d.methods.length === 1 ? d.methods[0].id : '' })) }
  const upload = async (f: File) => { const fd = new FormData(); fd.append('file', f); const r = await fetch('/api/public/uploads', { method: 'POST', body: fd }); const d = await r.json(); if (!r.ok) return setErr(d.error); setProof({ token: d.token, name: d.name }) }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setBusy(true); const m = info!.methods.find((x) => x.id === p.methodId)
    const r = await fetch('/api/public/payments/resubmit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref, email, payment: { methodId: p.methodId, amount: Number(p.amount), currency: m?.currency ?? info!.currency, transactionId: p.transactionId, paymentDate: p.paymentDate, ...(p.paymentTime && { paymentTime: p.paymentTime }), proof: proof?.token, declaration: p.declaration } }) })
    const d = await r.json(); setBusy(false); if (!r.ok) return setErr(d.details?.fields ? Object.values(d.details.fields).join(' · ') : d.error); setDone(d.message)
  }
  const m = info?.methods.find((x) => x.id === p.methodId)
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Submit corrected payment details</h1>
      {done ? <p className="mt-6 rounded-md bg-emerald-50 p-4 text-emerald-900" role="status">{done}</p> : !info ? (
        <form onSubmit={lookup} className="mt-6 space-y-4"><Text label="Application reference number" value={ref} onChange={setRef} /><Text label="Email used on the application" type="email" value={email} onChange={setEmail} />
          {err && <p role="alert" className="text-red-700">{err}</p>}<button className="min-h-12 rounded-md bg-emerald-800 px-6 text-white">Continue</button></form>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <p>Hello {info.applicantName}. {info.reason && <>Reason given: <strong>{info.reason}</strong>. </>}Amount due for <strong>{info.program}</strong>: <strong>{info.currency} {info.amountDue.toFixed(2)}</strong>.</p>
          <select aria-label="Payment method" required className={inputCls} value={p.methodId} onChange={(e) => setP({ ...p, methodId: e.target.value })}><option value="">Payment method…</option>{info.methods.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          {m && <div className="rounded-md border bg-slate-50 p-3 text-sm"><p>Account: <strong className="font-mono">{m.accountNumber}</strong>{m.accountHolder && <> · {m.accountHolder}</>}</p><p className="mt-1 whitespace-pre-line">{m.instructions}</p></div>}
          <Text label="Amount paid" type="number" value={p.amount} onChange={(v) => setP({ ...p, amount: v })} /><Text label="Transaction ID / reference" value={p.transactionId} onChange={(v) => setP({ ...p, transactionId: v })} />
          <div className="grid grid-cols-2 gap-3"><Text label="Payment date" type="date" value={p.paymentDate} onChange={(v) => setP({ ...p, paymentDate: v })} /><Text label="Time (optional)" type="time" value={p.paymentTime} onChange={(v) => setP({ ...p, paymentTime: v })} /></div>
          <div><label htmlFor="pf" className="mb-1 block font-medium">Proof of payment</label><input id="pf" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className={inputCls} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />{proof && <p className="mt-1 text-sm text-emerald-800">Uploaded: {proof.name}</p>}</div>
          <label className="flex gap-2 text-sm"><input type="checkbox" className="mt-1 h-5 w-5" checked={p.declaration} onChange={(e) => setP({ ...p, declaration: e.target.checked })} /><span>I declare these payment details and the proof are genuine.</span></label>
          {err && <p role="alert" className="text-red-700">{err}</p>}<button disabled={busy || !p.declaration} className="min-h-12 w-full rounded-md bg-emerald-800 text-white disabled:opacity-50">{busy ? 'Submitting…' : 'Submit'}</button>
        </form>)}
    </main>
  )
}
export default function Page() { return <Suspense><Inner /></Suspense> }
