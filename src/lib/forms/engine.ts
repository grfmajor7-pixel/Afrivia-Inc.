// Pure, dependency-free form engine shared by client (conditional display) and
// server (authoritative validation). Never trust the client's visibility decisions.

export type FieldType =
  | 'short_text' | 'long_text' | 'email' | 'phone' | 'number' | 'date' | 'time'
  | 'dropdown' | 'radio' | 'checkbox_group' | 'yes_no' | 'url'
  | 'file' | 'image_upload' | 'multi_file' | 'address' | 'country' | 'currency' | 'signature'
  | 'consent' | 'heading' | 'description'

export type Condition = {
  fieldId: string
  op: 'equals' | 'not_equals' | 'in' | 'contains'
  value: string | string[]
  /** What to do when the condition matches. Default: 'show'. 'require' = visible always, required only when matched. */
  effect?: 'show' | 'require'
}

export type FieldDef = {
  id: string
  type: FieldType
  systemKey?: string | null
  label: string
  description?: string | null
  placeholder?: string | null
  required: boolean
  characterLimit?: number | null
  options?: string[]
  condition?: Condition | null
  pattern?: string | null
}

export type Answers = Record<string, unknown>

const NON_INPUT: FieldType[] = ['heading', 'description']

export function evalCondition(c: Condition, answers: Answers): boolean {
  const v = answers[c.fieldId]
  const arr = Array.isArray(v) ? v.map(String) : v == null ? [] : [String(v)]
  switch (c.op) {
    case 'equals': return arr.length === 1 && arr[0] === String(c.value)
    case 'not_equals': return !(arr.length === 1 && arr[0] === String(c.value))
    case 'in': return arr.some((x) => (c.value as string[]).includes(x))
    case 'contains': return arr.includes(String(c.value))
  }
}

export function isVisible(f: FieldDef, answers: Answers): boolean {
  if (!f.condition || f.condition.effect === 'require') return true
  return evalCondition(f.condition, answers)
}

export function isRequired(f: FieldDef, answers: Answers): boolean {
  if (f.condition?.effect === 'require') return evalCondition(f.condition, answers)
  return f.required
}

import { COUNTRY_CODES } from '@/lib/forms/countries'

export const FILE_TYPES: FieldType[] = ['file', 'image_upload', 'multi_file']
export const MAX_MULTI_FILES = 5
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^\+?[0-9][0-9 ()\-]{6,20}$/

export type ValidationResult = { errors: Record<string, string>; cleaned: Answers }

/**
 * Validates `answers` against `fields`. Hidden fields are dropped (never stored) and
 * cannot fail validation. `fileOk` lets the server decide whether a file-token is valid.
 */
export function validateAnswers(fields: FieldDef[], answers: Answers, fileOk: (v: unknown) => boolean = () => true): ValidationResult {
  const errors: Record<string, string> = {}
  const cleaned: Answers = {}

  for (const f of fields) {
    if (NON_INPUT.includes(f.type)) continue
    if (!isVisible(f, answers)) continue

    const raw = answers[f.id]
    const empty = raw === undefined || raw === null || raw === '' || (Array.isArray(raw) && raw.length === 0) || (f.type === 'consent' && raw !== true)
    if (empty) {
      if (isRequired(f, answers)) errors[f.id] = f.type === 'consent' ? 'You must accept to continue' : 'This field is required'
      continue
    }

    switch (f.type) {
      case 'short_text': case 'long_text': {
        const s = String(raw).trim()
        const limit = f.characterLimit ?? (f.type === 'short_text' ? 200 : 5000)
        if (s.length > limit) errors[f.id] = `Maximum ${limit} characters`
        else if (f.pattern && !new RegExp(f.pattern).test(s)) errors[f.id] = 'Invalid format'
        else cleaned[f.id] = s
        break
      }
      case 'email': {
        const s = String(raw).trim().toLowerCase()
        if (!EMAIL.test(s) || s.length > 254) errors[f.id] = 'Enter a valid email address'
        else cleaned[f.id] = s
        break
      }
      case 'phone': {
        const s = String(raw).trim()
        if (!PHONE.test(s)) errors[f.id] = 'Enter a valid phone number'
        else cleaned[f.id] = s
        break
      }
      case 'url': {
        const s = String(raw).trim()
        try { const u = new URL(s); if (!['http:', 'https:'].includes(u.protocol)) throw 0; cleaned[f.id] = s }
        catch { errors[f.id] = 'Enter a valid URL starting with http(s)://' }
        break
      }
      case 'number': {
        const n = Number(raw)
        if (!Number.isFinite(n)) errors[f.id] = 'Enter a valid number'
        else cleaned[f.id] = n
        break
      }
      case 'date': {
        const s = String(raw)
        if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s))) errors[f.id] = 'Enter a valid date'
        else cleaned[f.id] = s
        break
      }
      case 'time': {
        const s = String(raw)
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) errors[f.id] = 'Enter a valid time'
        else cleaned[f.id] = s
        break
      }
      case 'dropdown': case 'radio': {
        const s = String(raw)
        if (!f.options?.includes(s)) errors[f.id] = 'Choose one of the listed options'
        else cleaned[f.id] = s
        break
      }
      case 'checkbox_group': {
        const arr = Array.isArray(raw) ? raw.map(String) : [String(raw)]
        if (arr.some((x) => !f.options?.includes(x))) errors[f.id] = 'Choose only from the listed options'
        else cleaned[f.id] = [...new Set(arr)]
        break
      }
      case 'yes_no': {
        if (raw !== 'Yes' && raw !== 'No') errors[f.id] = 'Choose Yes or No'
        else cleaned[f.id] = raw
        break
      }
      case 'consent': cleaned[f.id] = true; break
      case 'file': case 'image_upload': {
        if (typeof raw !== 'string' || !fileOk(raw)) errors[f.id] = 'Invalid or expired upload, please upload again'
        else cleaned[f.id] = raw
        break
      }
      case 'multi_file': {
        const arr = Array.isArray(raw) ? raw : [raw]
        if (arr.length > MAX_MULTI_FILES) errors[f.id] = `Upload at most ${MAX_MULTI_FILES} files`
        else if (arr.some((t) => typeof t !== 'string' || !fileOk(t))) errors[f.id] = 'Invalid or expired upload, please upload again'
        else cleaned[f.id] = arr
        break
      }
      case 'address': {
        const a = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
        const part = (k: string) => String(a[k] ?? '').trim()
        const out = { line1: part('line1'), city: part('city'), region: part('region'), country: part('country') }
        if (Object.values(out).some((v) => v.length > 200)) errors[f.id] = 'Each address part must be under 200 characters'
        else if (!out.line1 || !out.city) errors[f.id] = 'Enter at least the street and city'
        else if (out.country && !COUNTRY_CODES.includes(out.country)) errors[f.id] = 'Choose a valid country'
        else cleaned[f.id] = out
        break
      }
      case 'country': {
        const c = String(raw)
        if (!COUNTRY_CODES.includes(c)) errors[f.id] = 'Choose a valid country'
        else cleaned[f.id] = c
        break
      }
      case 'currency': {
        const n = Number(raw)
        if (!Number.isFinite(n) || n < 0 || n > 1e9) errors[f.id] = 'Enter a valid amount'
        else cleaned[f.id] = Math.round(n * 100) / 100
        break
      }
      case 'signature': {
        const s = String(raw).trim()
        if (s.length < 2 || s.length > 120) errors[f.id] = 'Type your full name to sign'
        else cleaned[f.id] = s
        break
      }
    }
  }
  return { errors, cleaned }
}

/** Money helpers: compare in integer minor units to avoid float drift. */
export const toCents = (n: number) => Math.round(n * 100)
