'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export function ProgramForm({ id }: { id?: string }) {
  const router = useRouter()
  const [data, setData] = useState<{ categories: any[]; program: any }>()
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const get = (u: string) => fetch(u).then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d })
    Promise.all([get('/api/program-categories'), id ? get('/api/programs') : null])
      .then(([c, p]) => {
        const program = p?.programs.find((x: any) => x.id === id)
        if (id && !program) throw new Error('Program not found')
        setData({ categories: c.categories, program: program ?? {} })
      })
      .catch(e => setError(e.message))
  }, [id])

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaving(true); setError('')
    const res = await fetch(id ? '/api/programs/' + id : '/api/programs', { method: id ? 'PATCH' : 'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) })
    if (res.ok) return router.push('/admin/programs')
    setError((await res.json()).error); setSaving(false)
  }

  if (!data) return <p className="p-6" role="status">{error || 'Loading…'}</p>
  const box = 'mt-1 w-full rounded-md border bg-background p-2'
  const p = data.program
  return (
    <form onSubmit={save} className="max-w-3xl space-y-4 p-6">
      <h1 className="text-3xl font-bold">{id ? 'Edit' : 'New'} program</h1>
      {[['title', 'Title'], ['slug', 'Slug'], ['programType', 'Program type']].map(([n, l]) => (
        <label key={n} className="block">{l}<input name={n} defaultValue={p[n]} required className={box} /></label>
      ))}
      <label className="block">Category<select name="categoryId" defaultValue={p.categoryId} required className={box}>{data.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      {data.categories.length === 0 && <p role="alert">No program categories exist yet, so a program cannot be saved.</p>}
      {[['shortDescription', 'Short description'], ['fullDescription', 'Full description'], ['objectives', 'Objectives'], ['eligibilityRequirements', 'Eligibility'], ['benefits', 'Benefits']].map(([n, l]) => (
        <label key={n} className="block">{l}<textarea name={n} defaultValue={p[n]} required rows={3} className={box} /></label>
      ))}
      <label className="block">Status<select name="status" defaultValue={p.status ?? 'Draft'} className={box}><option>Draft</option><option>Published</option><option>Archived</option></select></label>
      <div className="grid gap-4 md:grid-cols-2">
        {[['duration', 'Duration'], ['location', 'Location'], ['deliveryMethod', 'Delivery method'], ['currency', 'Currency (e.g. USD, LRD)']].map(([n, l]) => (
          <label key={n}>{l}<input name={n} defaultValue={p[n] ?? (n === 'currency' ? 'USD' : '')} className={box} /></label>
        ))}
        {[['tuitionFee', 'Tuition fee'], ['registrationFee', 'Registration fee'], ['applicationFee', 'Application fee'], ['maxDaysPerWeek', 'Max days per week'], ['weeklyTrainingHours', 'Weekly training hours']].map(([n, l]) => (
          <label key={n}>{l}<input name={n} type="number" min="0" step={n.endsWith('Fee') ? '0.01' : '1'} defaultValue={p[n] ?? ''} className={box} /></label>
        ))}
        {[['registrationOpenDate', 'Registration opens'], ['registrationCloseDate', 'Registration closes'], ['programCommencementDate', 'Program starts'], ['programCompletionDate', 'Program ends']].map(([n, l]) => (
          <label key={n}>{l}<input name={n} type="date" defaultValue={p[n]?.slice(0, 10) ?? ''} className={box} /></label>
        ))}
      </div>
      <label className="block"><input type="checkbox" name="applicationEnabled" defaultChecked={p.applicationEnabled} /> Accept applications</label>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save program'}</Button>
    </form>
  )
}
