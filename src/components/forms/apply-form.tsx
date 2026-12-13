'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { isVisible, FILE_TYPES, type FieldDef, type Answers } from '@/lib/forms/engine'
import { FieldInput, Chip, Text, type Upload } from '@/components/forms/field-input'
import { track, getSession } from '@/components/analytics/tracker'

type Method = { id: string; name: string; provider: string; accountNumber: string; accountHolder: string | null; bankName: string | null; currency: string; instructions: string; requiresReference: boolean; requiresProof: boolean }
type Definition = {
  open: boolean; closedReason: string | null
  form: { name: string; version: number; sections: { id: string; title: string | null; description: string | null; fields: FieldDef[] }[] }
  program: null | {
    title: string; headline: string | null; currency: string; registrationCloseDate: string | null; programCommencementDate: string | null
    payment: { required: boolean; requireProof: boolean; amountDue: number; instructions: string | null; methods: Method[] }
    scheduling: { maxDaysPerWeek: number; weeklyTrainingHours: number; sessionDuration: number | null; weekdays: { id: string; label: string }[]; timeSlots: { id: string; label: string }[] }
  }
}
type Errors = Record<string, string>
const inputCls = 'w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30'
const btn = 'inline-flex min-h-12 items-center justify-center rounded-md px-6 text-base font-medium transition disabled:opacity-50'

async function uploadFile(file: File): Promise<Upload> {
  const fd = new FormData(); fd.append('file', file)
  const res = await fetch('/api/public/uploads', { method: 'POST', body: fd })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Upload failed')
  return { token: data.token, name: data.name }
}

export function ApplyForm({ slug, eventId }: { slug: string; eventId?: string }) {
  const [def, setDef] = useState<Definition | null>(null)
  const [loadError, setLoadError] = useState('')
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [uploads, setUploads] = useState<Record<string, Upload[]>>({})
  const started = useRef(false)
  const draftKey = `afr_draft_${slug}`
  const [avail, setAvail] = useState<string[]>([])
  const [pay, setPay] = useState({ methodId: '', amount: '', transactionId: '', paymentDate: '', paymentTime: '', declaration: false })
  const [proof, setProof] = useState<Upload | null>(null)
  const [consent, setConsent] = useState(false)
  const [website, setWebsite] = useState('') // honeypot
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')
  const [done, setDone] = useState<{ referenceNumber: string; message: string } | null>(null)

  useEffect(() => {
    fetch(`/api/public/apply/${slug}`).then(async (r) => {
      const d = await r.json()
      if (!r.ok) throw new Error(d.error || 'Not found')
      setDef(d)
      const m = d.program?.payment.methods
      if (m?.length === 1) setPay((p) => ({ ...p, methodId: m[0].id }))
      if (d.program?.payment.required) setPay((p) => ({ ...p, amount: String(d.program.payment.amountDue) }))
    }).catch((e) => setLoadError(e.message))
  }, [slug])

  // Draft auto-save (answers only; never files or payment details). Cleared on successful submit.
  useEffect(() => { try { const d = JSON.parse(localStorage.getItem(draftKey) || 'null'); if (d?.answers) setAnswers(d.answers) } catch { /* ignore */ } }, [draftKey])
  useEffect(() => { try { if (Object.keys(answers).length) localStorage.setItem(draftKey, JSON.stringify({ answers, savedAt: Date.now() })) } catch { /* ignore */ } }, [answers, draftKey])

  const steps = useMemo(() => {
    if (!def) return []
    const s: { key: string; title: string }[] = def.form.sections.map((x, i) => ({ key: `s${i}`, title: x.title || `Part ${i + 1}` }))
    if (def.program && def.program.scheduling.weekdays.length) s.push({ key: 'availability', title: 'Your availability' })
    if (def.program?.payment.required) s.push({ key: 'payment', title: 'Payment' })
    s.push({ key: 'review', title: 'Review & submit' })
    return s
  }, [def])

  if (loadError) return <Shell><h1 className="text-2xl font-semibold text-slate-900">Application not found</h1><p className="mt-2 text-slate-600">{loadError}. Please check the link you were given.</p></Shell>
  if (!def) return <Shell><p className="text-slate-600" role="status">Loading…</p></Shell>
  if (done) return (
    <Shell>
      <h1 className="text-2xl font-semibold text-slate-900">Submission received</h1>
      <p className="mt-4 text-slate-700">{done.message}</p>
      <p className="mt-6 text-sm text-slate-500">Your reference number</p>
      <p className="font-mono text-2xl tracking-wider text-emerald-800" data-testid="reference">{done.referenceNumber}</p>
      <p className="mt-4 text-sm text-slate-600">Keep this number. You will need it if you contact AFRIVIA about your application.</p>
    </Shell>
  )
  if (!def.open) return (
    <Shell>
      <h1 className="text-2xl font-semibold text-slate-900">{def.program?.title ?? def.form.name}</h1>
      <p className="mt-4 rounded-md bg-amber-50 p-4 text-amber-900" role="alert">{def.closedReason}</p>
    </Shell>
  )

  const current = steps[step]
  const set = (id: string, v: unknown) => { if (!started.current) { started.current = true; track('form_start', { formSlug: slug }) } setAnswers((a) => ({ ...a, [id]: v })); setErrors((e) => { const { [id]: _, ...r } = e; return r }) }
  const sched = def.program?.scheduling
  const payment = def.program?.payment
  const method = payment?.methods.find((m) => m.id === pay.methodId)

  const validateStep = (): Errors => {
    const e: Errors = {}
    if (current.key.startsWith('s')) {
      const sec = def.form.sections[Number(current.key.slice(1))]
      for (const f of sec.fields) {
        if (['heading', 'description'].includes(f.type) || !isVisible(f, answers)) continue
        const v = FILE_TYPES.includes(f.type) ? uploads[f.id]?.length : answers[f.id]
        const empty = v === undefined || v === '' || v === false || (Array.isArray(v) && !v.length)
        const req = f.condition?.effect === 'require' ? false : f.required // server re-checks conditional-required
        if (req && empty) e[f.id] = f.type === 'consent' ? 'You must accept to continue' : 'This field is required'
      }
    }
    if (current.key === 'availability' && sched) {
      const days = avail.filter((id) => sched.weekdays.some((d) => d.id === id)).length
      const slots = avail.filter((id) => sched.timeSlots.some((d) => d.id === id)).length
      if (days === 0) e.availability = 'Select at least one day'
      else if (days > sched.maxDaysPerWeek) e.availability = `Select at most ${sched.maxDaysPerWeek} days`
      if (!e.availability && sched.timeSlots.length && slots === 0) e.availability = 'Select at least one time'
    }
    if (current.key === 'payment' && payment) {
      if (!pay.methodId) e['payment.methodId'] = 'Choose a payment method'
      if (method?.requiresReference && !pay.transactionId.trim()) e['payment.transactionId'] = 'Transaction ID / reference is required'
      if (!pay.paymentDate) e['payment.paymentDate'] = 'Enter the payment date'
      if (!(Number(pay.amount) >= payment.amountDue)) e['payment.amount'] = `Amount must be at least ${def.program!.currency} ${payment.amountDue.toFixed(2)}`
      if ((payment.requireProof || method?.requiresProof) && !proof) e['payment.proof'] = 'Upload your proof of payment'
      if (!pay.declaration) e['payment.declaration'] = 'Please confirm the declaration'
    }
    if (current.key === 'review' && !consent) e.consent = 'You must accept to submit'
    return e
  }

  const next = () => { const e = validateStep(); setErrors(e); if (!Object.keys(e).length) { setStep((s) => s + 1); window.scrollTo({ top: 0 }) } }

  const submit = async () => {
    const e = validateStep(); setErrors(e); if (Object.keys(e).length) return
    setBusy(true); setFormError('')
    const body = {
      answers: { ...answers, ...Object.fromEntries(def.form.sections.flatMap((x) => x.fields).filter((f) => uploads[f.id]?.length && isVisible(f, answers)).map((f) => [f.id, f.type === 'multi_file' ? uploads[f.id].map((u) => u.token) : uploads[f.id][0].token])) },
      consent: true, website, ...(eventId ? { eventId } : {}), utm: getSession()?.utm,
      ...(payment?.required ? { payment: { methodId: pay.methodId, amount: Number(pay.amount), currency: method?.currency ?? def.program!.currency, transactionId: pay.transactionId.trim(), paymentDate: pay.paymentDate, ...(pay.paymentTime ? { paymentTime: pay.paymentTime } : {}), proof: proof?.token, declaration: true } } : {}),
      ...(sched?.weekdays.length ? { availability: { optionIds: avail } } : {}),
    }
    try {
      const res = await fetch(`/api/public/apply/${slug}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const d = await res.json()
      if (!res.ok) {
        const fe: Errors = d.details?.fields ?? {}
        setErrors(fe); setFormError(d.error || 'Submission failed')
        // jump to the first step containing an error
        const firstSec = def.form.sections.findIndex((s) => s.fields.some((f) => fe[f.id]))
        if (firstSec >= 0) setStep(firstSec)
        else if (Object.keys(fe).some((k) => k.startsWith('payment'))) setStep(steps.findIndex((s) => s.key === 'payment'))
        else if (fe.availability) setStep(steps.findIndex((s) => s.key === 'availability'))
      } else { try { localStorage.removeItem(draftKey) } catch { /* ignore */ } setDone({ referenceNumber: d.referenceNumber, message: d.message }) }
    } catch { setFormError('Network error. Please check your connection and try again.') }
    setBusy(false)
  }

  const toggleAvail = (id: string, group: 'weekdays' | 'timeSlots') => {
    setErrors((e) => { const { availability: _, ...r } = e; return r })
    setAvail((cur) => {
      if (cur.includes(id)) return cur.filter((x) => x !== id)
      if (group === 'weekdays' && cur.filter((x) => sched!.weekdays.some((d) => d.id === x)).length >= sched!.maxDaysPerWeek) {
        setErrors((e) => ({ ...e, availability: `You can select at most ${sched!.maxDaysPerWeek} days` })); return cur
      }
      return [...cur, id]
    })
  }

  return (
    <Shell>
      <p className="text-sm font-medium uppercase tracking-wide text-emerald-800">{def.program?.title ?? def.form.name}</p>
      {def.program?.headline && <p className="mt-1 text-slate-600">{def.program.headline}</p>}
      <ol className="mt-6 flex gap-1" aria-label="Progress">
        {steps.map((s, i) => <li key={s.key} className={`h-1.5 flex-1 rounded ${i <= step ? 'bg-emerald-700' : 'bg-slate-200'}`} aria-current={i === step ? 'step' : undefined} />)}
      </ol>
      <h1 className="mt-4 text-xl font-semibold text-slate-900">{current.title} <span className="text-sm font-normal text-slate-500">· Step {step + 1} of {steps.length}</span></h1>
      {formError && <p className="mt-4 rounded-md bg-red-50 p-3 text-red-800" role="alert">{formError}</p>}

      <div className="mt-6 space-y-5">
        {current.key.startsWith('s') && def.form.sections[Number(current.key.slice(1))].fields.filter((f) => isVisible(f, answers)).map((f) => (
          <FieldInput key={f.id} f={f} value={answers[f.id]} uploads={uploads[f.id]} error={errors[f.id]} onChange={(v) => set(f.id, v)}
            onRemoveUpload={(i) => setUploads((x) => ({ ...x, [f.id]: (x[f.id] ?? []).filter((_, k) => k !== i) }))}
            onUpload={async (files) => { try { const done: Upload[] = []; for (const file of files) done.push(await uploadFile(file)); setUploads((x) => ({ ...x, [f.id]: f.type === 'multi_file' ? [...(x[f.id] ?? []), ...done].slice(0, 5) : [done[0]] })); setErrors((e) => { const { [f.id]: _, ...r } = e; return r }) } catch (err) { setErrors((e) => ({ ...e, [f.id]: (err as Error).message })) } }} />
        ))}

        {current.key === 'availability' && sched && (
          <>
            <p className="text-slate-700">Choose up to <strong>{sched.maxDaysPerWeek}</strong> days per week{sched.weeklyTrainingHours ? ` (about ${sched.weeklyTrainingHours} training hours per week)` : ''}.</p>
            <fieldset><legend className="mb-2 font-medium text-slate-900">Preferred days</legend>
              <div className="grid grid-cols-2 gap-2">{sched.weekdays.map((d) => <Chip key={d.id} on={avail.includes(d.id)} onClick={() => toggleAvail(d.id, 'weekdays')}>{d.label}</Chip>)}</div></fieldset>
            {sched.timeSlots.length > 0 && <fieldset><legend className="mb-2 font-medium text-slate-900">Preferred class times</legend>
              <div className="grid grid-cols-3 gap-2">{sched.timeSlots.map((d) => <Chip key={d.id} on={avail.includes(d.id)} onClick={() => toggleAvail(d.id, 'timeSlots')}>{d.label}</Chip>)}</div></fieldset>}
            {errors.availability && <p className="text-sm text-red-700" role="alert">{errors.availability}</p>}
            <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-600">Your selected days and times represent your availability and preferences. Final class schedules will be communicated by AFRIVIA after registration review and class organization.</p>
          </>
        )}

        {current.key === 'payment' && payment && def.program && (
          <>
            <p className="text-slate-700">Amount due: <strong>{def.program.currency} {payment.amountDue.toFixed(2)}</strong>. Make the payment first, then enter the details and upload your receipt.</p>
            {payment.methods.length === 0 && <p className="rounded-md bg-amber-50 p-3 text-amber-900">No payment method is configured for this program yet. Please contact AFRIVIA.</p>}
            <fieldset><legend className="mb-2 font-medium text-slate-900">Payment method</legend>
              <div className="space-y-2">{payment.methods.map((m) => (
                <label key={m.id} className={`block cursor-pointer rounded-md border p-3 ${pay.methodId === m.id ? 'border-emerald-700 bg-emerald-50' : 'border-slate-300'}`}>
                  <input type="radio" name="method" className="mr-2" checked={pay.methodId === m.id} onChange={() => setPay((p) => ({ ...p, methodId: m.id }))} /> <strong>{m.name}</strong>
                </label>))}</div>
              {errors['payment.methodId'] && <p className="mt-1 text-sm text-red-700">{errors['payment.methodId']}</p>}</fieldset>
            {method && (
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
                <p><span className="text-slate-500">Account / wallet number:</span> <strong className="font-mono">{method.accountNumber}</strong></p>
                {method.accountHolder && <p><span className="text-slate-500">Account holder:</span> <strong>{method.accountHolder}</strong></p>}
                {method.bankName && <p><span className="text-slate-500">Bank:</span> {method.bankName}</p>}
                <p><span className="text-slate-500">Currency:</span> {method.currency}</p>
                <p className="mt-2 whitespace-pre-line">{method.instructions}</p>
              </div>)}
            <Text label="Amount paid" type="number" value={pay.amount} error={errors['payment.amount']} onChange={(v) => setPay((p) => ({ ...p, amount: v }))} />
            <Text label="Transaction ID / reference" value={pay.transactionId} error={errors['payment.transactionId']} onChange={(v) => setPay((p) => ({ ...p, transactionId: v }))} />
            <div className="grid grid-cols-2 gap-3"><Text label="Payment date" type="date" value={pay.paymentDate} error={errors['payment.paymentDate']} onChange={(v) => setPay((p) => ({ ...p, paymentDate: v }))} />
              <Text label="Payment time (optional)" type="time" value={pay.paymentTime} onChange={(v) => setPay((p) => ({ ...p, paymentTime: v }))} /></div>
            <div><label className="mb-1 block font-medium text-slate-900" htmlFor="proof">Proof of payment (screenshot or PDF, max 5 MB)</label>
              <input id="proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className={inputCls}
                onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { setProof(await uploadFile(f)); setErrors((x) => { const { 'payment.proof': _, ...r } = x; return r }) } catch (err) { setProof(null); setErrors((x) => ({ ...x, 'payment.proof': (err as Error).message })) } }} />
              {proof && <p className="mt-1 text-sm text-emerald-800">Uploaded: {proof.name}</p>}
              {errors['payment.proof'] && <p className="mt-1 text-sm text-red-700" role="alert">{errors['payment.proof']}</p>}</div>
            <label className="flex gap-2 text-sm text-slate-800"><input type="checkbox" className="mt-1 h-5 w-5" checked={pay.declaration} onChange={(e) => setPay((p) => ({ ...p, declaration: e.target.checked }))} />
              <span>I declare that I made this payment and that the details and proof I am submitting are genuine. I understand it will be verified by the AFRIVIA Finance Team before my registration is confirmed.</span></label>
            {errors['payment.declaration'] && <p className="text-sm text-red-700">{errors['payment.declaration']}</p>}
          </>
        )}

        {current.key === 'review' && (
          <>
            <dl className="divide-y divide-slate-200 rounded-md border border-slate-200 text-sm">
              {def.form.sections.flatMap((s) => s.fields).filter((f) => isVisible(f, answers) && !['heading', 'description'].includes(f.type)).map((f) => {
                const v = FILE_TYPES.includes(f.type) ? uploads[f.id]?.map((u) => u.name).join(', ') : f.type === 'address' && answers[f.id] ? Object.values(answers[f.id] as Record<string, string>).filter(Boolean).join(', ') : answers[f.id]
                if (v === undefined || v === '' || v === false) return null
                return <div key={f.id} className="grid grid-cols-3 gap-2 p-3"><dt className="col-span-1 text-slate-500">{f.label}</dt><dd className="col-span-2 break-words text-slate-900">{Array.isArray(v) ? v.join(', ') : v === true ? 'Yes' : String(v)}</dd></div>
              })}
              {payment?.required && <div className="grid grid-cols-3 gap-2 p-3"><dt className="text-slate-500">Payment</dt><dd className="col-span-2">{method?.name} · {def.program!.currency} {pay.amount} · Ref {pay.transactionId} <span className="block text-slate-500">Proof: {proof?.name}</span></dd></div>}
            </dl>
            <label className="flex gap-2 text-sm text-slate-800"><input type="checkbox" className="mt-1 h-5 w-5" checked={consent} onChange={(e) => { setConsent(e.target.checked); setErrors((x) => { const { consent: _, ...r } = x; return r }) }} />
              <span>I consent to AFRIVIA INC. collecting and processing the information and documents I have provided for the purpose of handling this application, and I confirm the information is accurate.</span></label>
            {errors.consent && <p className="text-sm text-red-700" role="alert">{errors.consent}</p>}
            <div aria-hidden className="absolute -left-[9999px]"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
          </>
        )}
      </div>

      <div className="mt-8 flex gap-3">
        {step > 0 && <button type="button" className={`${btn} border border-slate-300 text-slate-800`} onClick={() => { setStep(step - 1); window.scrollTo({ top: 0 }) }}>Back</button>}
        {current.key !== 'review'
          ? <button type="button" className={`${btn} flex-1 bg-emerald-800 text-white hover:bg-emerald-900`} onClick={next}>Continue</button>
          : <button type="button" className={`${btn} flex-1 bg-emerald-800 text-white hover:bg-emerald-900`} disabled={busy} onClick={submit}>{busy ? 'Submitting…' : 'Submit'}</button>}
      </div>
    </Shell>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">{children}</div>
}
