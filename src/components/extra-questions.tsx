'use client'
import { useEffect, useState } from 'react'

export function ExtraQuestions({ slug }: { slug: string }) {
  const [fields, setFields] = useState<{ label: string; type: string; required: boolean }[]>([])
  useEffect(() => { fetch('/api/public/forms?slug=' + encodeURIComponent(slug)).then(r => r.json()).then(d => setFields(d.fields ?? [])).catch(() => {}) }, [slug])
  return fields.map((f, i) => (
    <label key={i} className="block">{f.label}
      {f.type === 'textarea' ? <textarea name={'q:' + f.label} required={f.required} className="mt-1 w-full rounded-md border bg-background p-2" /> : <input name={'q:' + f.label} type={f.type} required={f.required} className="mt-1 w-full rounded-md border bg-background p-2" />}
    </label>
  ))
}
