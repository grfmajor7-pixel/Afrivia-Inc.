'use client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

const box = 'w-full rounded-md border bg-background p-2'

export default function NotificationsPage() {
  const [data, setData] = useState<{ templates: any[]; history: any[] }>()
  const [edit, setEdit] = useState<any>(null)
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const get = (u: string) => fetch(u).then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d })
    Promise.all([get('/api/email-templates'), get('/api/audit')])
      .then(([t, a]) => setData({ templates: t.templates, history: (a.logs ?? a.auditLogs ?? []).filter((l: any) => l.entityType === 'Email') }))
      .catch(e => setMessage(e.message))
  }, [version])

  async function send(url: string, method: string, body: object, done: string) {
    setMessage('Working…')
    const res = await fetch(url, { method, body: JSON.stringify(body) })
    setMessage(res.ok ? done : (await res.json()).error)
    if (res.ok && done !== 'Test email accepted by the mail server') setEdit(null)
    setVersion(v => v + 1)
  }

  if (!data) return <p className="p-6" role="status">{message || 'Loading…'}</p>
  const set = (k: string, v: unknown) => setEdit({ ...edit, [k]: v })

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-3xl font-bold">Email templates</h1>
      <p>Automatic emails use the templates named <code>application_received</code> and <code>application_status</code>, <code>payment_verified</code> and <code>payment_rejected</code>. Variables: {'{{applicantName}} {{programName}} {{applicationReference}} {{status}}'}. Payment emails also have {'{{paymentReference}} {{paymentAmount}}'}</p>
      {message && <p role="status">{message}</p>}
      <Button onClick={() => setEdit({ name: '', subject: '', htmlContent: '', isActive: true })}>New template</Button>
      {data.templates.length === 0 && <p>No templates yet.</p>}
      {data.templates.map(t => (
        <div key={t.id} className="flex flex-wrap items-center gap-2 border-b py-2">
          <span className="flex-1">{t.name} · {t.subject} · {t.isActive ? 'Enabled' : 'Disabled'}</span>
          <Button variant="outline" onClick={() => setEdit(t)}>Edit</Button>
          <Button variant="outline" onClick={() => { const to = window.prompt('Send a test of the saved template to'); if (to) send('/api/email-templates/' + t.id, 'POST', { to }, 'Test email accepted by the mail server') }}>Test send</Button>
          <Button variant="outline" onClick={() => window.confirm('Delete this template?') && send('/api/email-templates/' + t.id, 'DELETE', {}, 'Deleted')}>Delete</Button>
        </div>
      ))}
      {edit && (
        <form className="space-y-2 rounded-lg border p-4" onSubmit={e => { e.preventDefault(); send(edit.id ? '/api/email-templates/' + edit.id : '/api/email-templates', edit.id ? 'PUT' : 'POST', edit, 'Saved') }}>
          <input className={box} required placeholder="Name" value={edit.name} onChange={e => set('name', e.target.value)} />
          <input className={box} required placeholder="Subject" value={edit.subject} onChange={e => set('subject', e.target.value)} />
          <textarea className={box} required rows={8} placeholder="Body (HTML)" value={edit.htmlContent} onChange={e => set('htmlContent', e.target.value)} />
          <label><input type="checkbox" checked={edit.isActive} onChange={e => set('isActive', e.target.checked)} /> Enabled</label>
          <iframe title="Preview" sandbox="" srcDoc={edit.htmlContent} className="h-48 w-full border bg-white" />
          <div className="flex gap-2"><Button type="submit">Save</Button><Button type="button" variant="outline" onClick={() => setEdit(null)}>Cancel</Button></div>
        </form>
      )}
      <h2 className="text-xl font-bold">Send history</h2>
      {data.history.length === 0 && <p>No emails recorded.</p>}
      {data.history.map(h => <p key={h.id} className="border-b py-1 text-sm">{new Date(h.createdAt).toLocaleString()} · {h.action} · {h.changes}</p>)}
    </div>
  )
}
