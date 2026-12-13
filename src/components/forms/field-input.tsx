'use client'

import type { FieldDef } from '@/lib/forms/engine'
import { COUNTRY_CODES, countryName } from '@/lib/forms/countries'

export type Upload = { token: string; name: string }
export const inputCls = 'w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-base text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/30'
const ACCEPT = 'image/jpeg,image/png,image/webp,application/pdf'
const IMG = 'image/jpeg,image/png,image/webp'

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-12 rounded-md border px-3 text-base ${on ? 'border-emerald-800 bg-emerald-800 text-white' : 'border-slate-300 bg-white text-slate-800'}`}>{children}</button>
}
export function Text({ label, value, onChange, error, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; error?: string; type?: string }) {
  const id = `t-${label.replace(/\W+/g, '-')}`
  return <div><label htmlFor={id} className="mb-1 block font-medium text-slate-900">{label}</label><input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} aria-invalid={!!error} />{error && <p className="mt-1 text-sm text-red-700" role="alert">{error}</p>}</div>
}

type Props = { f: FieldDef; value: unknown; uploads?: Upload[]; error?: string; onChange: (v: unknown) => void; onUpload?: (files: File[]) => void; onRemoveUpload?: (i: number) => void; idPrefix?: string }

export function FieldInput({ f, value, uploads = [], error, onChange, onUpload, onRemoveUpload, idPrefix = 'f' }: Props) {
  const id = `${idPrefix}-${f.id}`
  const optional = !f.required && f.type !== 'consent' && f.condition?.effect !== 'require'
  const label = <label htmlFor={id} className="mb-1 block font-medium text-slate-900">{f.label}{optional && <span className="font-normal text-slate-500"> (optional)</span>}</label>
  const legend = <legend className="mb-1 font-medium text-slate-900">{f.label}{optional && <span className="font-normal text-slate-500"> (optional)</span>}</legend>
  const err = error && <p className="mt-1 text-sm text-red-700" role="alert">{error}</p>
  const desc = f.description && <p className="mb-1 text-sm text-slate-500">{f.description}</p>
  const describedBy = error ? undefined : undefined
  void describedBy
  switch (f.type) {
    case 'heading': return <h2 className="pt-2 text-lg font-semibold text-slate-900">{f.label}</h2>
    case 'description': return <p className="text-slate-600">{f.label}</p>
    case 'long_text': return <div>{label}{desc}<textarea id={id} rows={5} maxLength={f.characterLimit ?? 5000} value={String(value ?? '')} placeholder={f.placeholder ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls} aria-invalid={!!error} />{err}</div>
    case 'dropdown': return <div>{label}{desc}<select id={id} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} className={inputCls} aria-invalid={!!error}><option value="">Select…</option>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>{err}</div>
    case 'country': return <div>{label}{desc}<select id={id} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} className={inputCls} aria-invalid={!!error}><option value="">Select country…</option>{COUNTRY_CODES.map((c) => ({ c, n: countryName(c) })).sort((a, b) => a.n.localeCompare(b.n)).map(({ c, n }) => <option key={c} value={c}>{n}</option>)}</select>{err}</div>
    case 'radio': case 'yes_no': {
      const opts = f.type === 'yes_no' ? ['Yes', 'No'] : f.options ?? []
      return <fieldset>{legend}{desc}<div className="space-y-2">{opts.map((o) => <label key={o} className="flex min-h-11 items-center gap-2"><input type="radio" name={id} className="h-5 w-5" checked={value === o} onChange={() => onChange(o)} />{o}</label>)}</div>{err}</fieldset>
    }
    case 'checkbox_group': { const cur = (Array.isArray(value) ? value : []) as string[]
      return <fieldset>{legend}{desc}<div className="space-y-2">{f.options?.map((o) => <label key={o} className="flex min-h-11 items-start gap-2"><input type="checkbox" className="mt-1 h-5 w-5" checked={cur.includes(o)} onChange={(e) => onChange(e.target.checked ? [...cur, o] : cur.filter((x) => x !== o))} />{o}</label>)}</div>{err}</fieldset> }
    case 'consent': return <div><label className="flex gap-2 text-slate-800"><input type="checkbox" className="mt-1 h-5 w-5" checked={value === true} onChange={(e) => onChange(e.target.checked)} /><span>{f.label}</span></label>{err}</div>
    case 'address': { const a = (value && typeof value === 'object' ? value : {}) as Record<string, string>; const set = (k: string, v: string) => onChange({ ...a, [k]: v })
      return <fieldset>{legend}{desc}<div className="space-y-2">
        <input aria-label="Street address" placeholder="Street address" className={inputCls} value={a.line1 ?? ''} onChange={(e) => set('line1', e.target.value)} />
        <div className="grid grid-cols-2 gap-2"><input aria-label="City" placeholder="City" className={inputCls} value={a.city ?? ''} onChange={(e) => set('city', e.target.value)} /><input aria-label="State / county" placeholder="State / county" className={inputCls} value={a.region ?? ''} onChange={(e) => set('region', e.target.value)} /></div>
        <select aria-label="Country" className={inputCls} value={a.country ?? ''} onChange={(e) => set('country', e.target.value)}><option value="">Country…</option>{COUNTRY_CODES.map((c) => ({ c, n: countryName(c) })).sort((x, y) => x.n.localeCompare(y.n)).map(({ c, n }) => <option key={c} value={c}>{n}</option>)}</select></div>{err}</fieldset> }
    case 'currency': return <div>{label}{desc}<div className="flex"><span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-slate-600">{f.options?.[0] || 'USD'}</span><input id={id} type="number" inputMode="decimal" min={0} step="0.01" className={`${inputCls} rounded-l-none`} value={String(value ?? '')} placeholder={f.placeholder ?? ''} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} /></div>{err}</div>
    case 'signature': return <div>{label}{desc}<input id={id} className={`${inputCls} font-serif italic`} value={String(value ?? '')} placeholder={f.placeholder ?? 'Type your full name to sign'} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} /><p className="mt-1 text-xs text-slate-500">Typing your name acts as your electronic signature for this submission.</p>{err}</div>
    case 'file': case 'image_upload': case 'multi_file': {
      const multi = f.type === 'multi_file'
      return <div>{label}{desc}<input id={id} type="file" multiple={multi} accept={f.type === 'image_upload' ? IMG : ACCEPT} className={inputCls} onChange={(e) => { const fs = Array.from(e.target.files ?? []); if (fs.length) onUpload?.(fs); e.target.value = '' }} />
        {uploads.length > 0 && <ul className="mt-1 space-y-1 text-sm text-emerald-800">{uploads.map((u, i) => <li key={u.token}>Uploaded: {u.name} {onRemoveUpload && <button type="button" className="ml-2 underline" onClick={() => onRemoveUpload(i)}>remove</button>}</li>)}</ul>}
        <p className="mt-1 text-xs text-slate-500">{f.type === 'image_upload' ? 'JPG, PNG or WEBP' : 'JPG, PNG, WEBP or PDF'}, up to 5 MB{multi ? ' each, max 5 files' : ''}.</p>{err}</div>
    }
    default: {
      const type = { email: 'email', phone: 'tel', number: 'number', date: 'date', time: 'time', url: 'url' }[f.type as string] ?? 'text'
      return <div>{label}{desc}<input id={id} type={type} inputMode={f.type === 'phone' ? 'tel' : undefined} autoComplete={f.systemKey === 'applicant_email' ? 'email' : f.systemKey === 'applicant_name' ? 'name' : f.systemKey === 'applicant_phone' ? 'tel' : undefined} maxLength={f.characterLimit ?? undefined} value={String(value ?? '')} placeholder={f.placeholder ?? ''} onChange={(e) => onChange(e.target.value)} className={inputCls} aria-invalid={!!error} />{err}</div>
    }
  }
}
