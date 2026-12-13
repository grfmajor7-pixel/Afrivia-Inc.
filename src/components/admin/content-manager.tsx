'use client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { TYPES, TypeName } from '@/lib/content-types'

export function ContentManager({ type }: { type: TypeName }) {
  const t = TYPES[type]
  const url = '/api/manage/' + type
  const [items, setItems] = useState<any[]>()
  const [edit, setEdit] = useState<any>(null)
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    fetch(url).then(async r => { const d = await r.json(); if (r.ok) setItems(d.items); else setMessage(d.error) }).catch(() => setMessage('Could not load'))
  }, [url, version])

  async function send(target: string, method: string, body?: object) {
    setMessage('Working…')
    const res = await fetch(target, { method, body: body && JSON.stringify(body) })
    setMessage(res.ok ? 'Done' : (await res.json()).error)
    if (res.ok) { setEdit(null); setVersion(v => v + 1) }
  }

  if (!items) return <p className="p-6" role="status">{message || 'Loading…'}</p>
  const box = 'mt-1 w-full rounded-md border bg-background p-2'
  const fields: string[] = [...t.fields, ...(t.category ? ['categoryName'] : [])]

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-3xl font-bold">{t.label}</h1>
      {message && <p role="status">{message}</p>}
      <Button onClick={() => setEdit({})}>Add new</Button>
      {edit && (
        <form key={edit.id ?? 'new'} className="max-w-2xl space-y-2 rounded-lg border p-4" onSubmit={e => { e.preventDefault(); send(edit.id ? `${url}?id=${edit.id}` : url, edit.id ? 'PATCH' : 'POST', Object.fromEntries(new FormData(e.currentTarget))) }}>
          {fields.map(f => {
            const value = f === 'categoryName' ? edit.category?.name : f.endsWith('Date') ? edit[f]?.slice(0, 10) : edit[f]
            const long = /Description|content|summary|description/.test(f)
            return (
              <label key={f} className="block">{f.replace(/([A-Z])/g, ' $1').toLowerCase()}{f === 'slug' && ' (optional)'}
                {long ? <textarea name={f} defaultValue={value} required rows={4} className={box} />
                  : <input name={f} type={f.endsWith('Date') ? 'date' : 'text'} defaultValue={value} required={f !== 'slug' && f !== 'venue'} className={box} />}
              </label>
            )
          })}
          <label className="block">status<select name="status" defaultValue={edit.status ?? 'Draft'} className={box}><option>Draft</option><option>Published</option><option>Archived</option></select></label>
          <div className="flex gap-2"><Button type="submit">Save</Button><Button type="button" variant="outline" onClick={() => setEdit(null)}>Cancel</Button></div>
        </form>
      )}
      {items.length === 0 && <p>Nothing added yet.</p>}
      {items.map(i => (
        <div key={i.id} className="flex flex-wrap items-center gap-2 border-b py-2">
          <span className="flex-1">{i[t.key]} · {i.status}</span>
          <Button variant="outline" onClick={() => setEdit(i)}>Edit</Button>
          <Button variant="outline" onClick={() => window.confirm('Delete permanently?') && send(`${url}?id=${i.id}`, 'DELETE')}>Delete</Button>
        </div>
      ))}
    </div>
  )
}
