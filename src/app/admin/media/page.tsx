'use client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export default function MediaPage() {
  const [items, setItems] = useState<any[]>()
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    fetch('/api/media').then(async r => { const d = await r.json(); if (r.ok) setItems(d.media ?? d.assets ?? []); else setMessage(d.error) }).catch(() => setMessage('Could not load media'))
  }, [version])

  async function upload(file: File) {
    setMessage('Uploading…')
    try {
      const form = new FormData()
      form.set('file', file)
      form.set('category', 'media')
      const up = await fetch('/api/upload', { method: 'POST', body: form })
      const u = await up.json()
      if (!up.ok) throw new Error(u.error)
      const res = await fetch('/api/media', { method: 'POST', body: JSON.stringify({ name: u.name, url: u.url, type: u.type, size: u.size, category: 'media' }) })
      if (!res.ok) throw new Error((await res.json()).error)
      setMessage('Uploaded')
      setVersion(v => v + 1)
    } catch (e) {
      setMessage((e as Error).message || 'Upload failed')
    }
  }

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-3xl font-bold">Media Library</h1>
      <input type="file" accept="image/*,.pdf" aria-label="Upload file" onChange={e => e.target.files?.[0] && upload(e.target.files[0])} />
      {message && <p role="status">{message}</p>}
      {items?.length === 0 && <p>No files yet.</p>}
      {items?.map(m => (
        <div key={m.id} className="flex flex-wrap items-center gap-2 border-b py-2">
          <a className="flex-1 underline" href={m.url} target="_blank" rel="noreferrer">{m.originalName}</a>
          <Button variant="outline" onClick={() => navigator.clipboard.writeText(m.url).then(() => setMessage('Link copied'))}>Copy link</Button>
          <Button variant="outline" onClick={async () => { if (!window.confirm('Remove from the library?')) return; const r = await fetch('/api/media?id=' + m.id, { method: 'DELETE' }); setMessage(r.ok ? 'Removed' : (await r.json()).error); setVersion(v => v + 1) }}>Remove</Button>
        </div>
      ))}
    </div>
  )
}
