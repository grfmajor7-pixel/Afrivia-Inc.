'use client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import fields from '@/lib/content-fields.json'

export default function ContentPage() {
  const [values, setValues] = useState<Record<string, string>>()
  const [page, setPage] = useState('Home')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api/content-text').then(async r => { const d = await r.json(); if (r.ok) setValues(d.content); else setMessage(d.error) }).catch(() => setMessage('Could not load content'))
  }, [])

  if (!values) return <p className="p-6" role="status">{message || 'Loading…'}</p>
  return (
    <form className="max-w-3xl space-y-4 p-6" onSubmit={async e => {
      e.preventDefault()
      setMessage('Saving…')
      const res = await fetch('/api/content-text', { method: 'PUT', body: JSON.stringify(values) })
      const data = await res.json()
      if (res.ok) setValues(data.content)
      setMessage(res.ok ? 'Published' : data.error)
    }}>
      <h1 className="text-3xl font-bold">Website content</h1>
      <p>Changes go live as soon as you publish.</p>
      <div className="flex gap-2">
        {['Home', 'About'].map(p => <Button key={p} type="button" variant={p === page ? 'default' : 'outline'} onClick={() => setPage(p)}>{p} page</Button>)}
        <Button variant="ghost" asChild><a href={page === 'Home' ? '/' : '/about'} target="_blank">View page</a></Button>
      </div>
      {fields.filter(f => f.page === page).map(f => (
        <label key={f.key} className="block text-sm font-medium">{f.label}
          <textarea rows={f.value.length > 90 ? 4 : 1} className="mt-1 w-full rounded-md border bg-background p-2 font-normal" value={values[f.key] ?? ''} onChange={e => setValues({ ...values, [f.key]: e.target.value })} />
        </label>
      ))}
      {message && <p role="status">{message}</p>}
      <Button type="submit">Publish changes</Button>
    </form>
  )
}
