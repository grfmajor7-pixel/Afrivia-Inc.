'use client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

const keys = ['siteName', 'siteTagline', 'siteDescription', 'contactEmail', 'contactPhone', 'whatsappNumber', 'location']

export default function SettingsPage() {
  const [values, setValues] = useState<Record<string, string>>()
  const [message, setMessage] = useState('')
  const [missing, setMissing] = useState<string[]>()
  useEffect(() => { fetch('/api/settings/email-status').then(r => (r.ok ? r.json() : null)).then(d => d && setMissing(d.missing)).catch(() => {}) }, [])

  useEffect(() => {
    fetch('/api/settings').then(async r => { const d = await r.json(); if (r.ok) setValues(d.settings); else setMessage(d.error) }).catch(() => setMessage('Could not load settings'))
  }, [])

  if (!values) return <p className="p-6" role="status">{message || 'Loading…'}</p>
  return (
    <form className="max-w-2xl space-y-4 p-6" onSubmit={async e => {
      e.preventDefault()
      const res = await fetch('/api/settings', { method: 'PUT', body: JSON.stringify(values) })
      setMessage(res.ok ? 'Settings saved' : (await res.json()).error)
    }}>
      <h1 className="text-3xl font-bold">Settings</h1>
      {keys.map(k => (
        <label key={k} className="block">{k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())}
          <input className="mt-1 w-full rounded-md border bg-background p-2" value={values[k] ?? ''} onChange={e => setValues({ ...values, [k]: e.target.value })} />
        </label>
      ))}
      <label className="block"><input type="checkbox" checked={values.applicationsOpen !== 'no'} onChange={e => setValues({ ...values, applicationsOpen: e.target.checked ? 'yes' : 'no' })} /> Accept applications on the website</label>
      {missing && <p>Email setup: {missing.length ? 'missing ' + missing.join(', ') : 'all SMTP settings are present (send a test email to confirm they work)'}</p>}
      {message && <p role="status">{message}</p>}
      <Button type="submit">Save settings</Button>
    </form>
  )
}
