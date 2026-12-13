'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default function FormBuilderPage() {
  const { id } = useParams<{ id: string }>()
  const [fields, setFields] = useState<any[]>()
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    fetch('/api/forms/' + id).then(async r => { const d = await r.json(); if (!r.ok) return setMessage(d.error); setName(d.form.name); setFields(d.form.sections.flatMap((s: any) => s.fields)) }).catch(() => setMessage('Could not load the form'))
  }, [id])
  if (!fields) return <p className="p-6" role="status">{message || 'Loading…'}</p>
  const set = (i: number, patch: object) => setFields(fields.map((f, n) => (n === i ? { ...f, ...patch } : f)))
  return (
    <form className="max-w-3xl space-y-3 p-6" onSubmit={async e => { e.preventDefault(); const r = await fetch('/api/forms/' + id, { method: 'PUT', body: JSON.stringify({ fields }) }); setMessage(r.ok ? 'Saved' : (await r.json()).error) }}>
      <h1 className="text-3xl font-bold">{name}</h1>
      <p>These questions appear after the standard ones on the application page.</p>
      {fields.map((f, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2 border-b py-2">
          <input aria-label="Question" required className="flex-1 rounded-md border bg-background p-2" value={f.label} onChange={e => set(i, { label: e.target.value })} />
          <select aria-label="Answer type" className="rounded-md border bg-background p-2" value={f.fieldType} onChange={e => set(i, { fieldType: e.target.value })}>{['text', 'textarea', 'number', 'date'].map(t => <option key={t}>{t}</option>)}</select>
          <label><input type="checkbox" checked={f.isRequired} onChange={e => set(i, { isRequired: e.target.checked })} /> Required</label>
          <Button type="button" variant="outline" onClick={() => setFields(fields.filter((_, n) => n !== i))}>Remove</Button>
        </div>
      ))}
      {message && <p role="status">{message}</p>}
      <div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setFields([...fields, { label: '', fieldType: 'text', isRequired: false }])}>Add question</Button><Button type="submit">Save</Button></div>
    </form>
  )
}
