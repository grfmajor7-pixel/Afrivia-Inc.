'use client'
import { useEffect, useState } from 'react'

type L = { id: string; action: string; entityType: string; entityId: string | null; changes: string | null; createdAt: string; user: { email: string } | null }
export default function AuditPage() {
  const [logs, setLogs] = useState<L[]>([]); const [action, setAction] = useState(''); const [err, setErr] = useState(''); const [open, setOpen] = useState<string | null>(null)
  useEffect(() => { const t = setTimeout(() => fetch(`/api/audit?${action ? `action=${encodeURIComponent(action)}` : ''}`).then(async (r) => { const d = await r.json(); if (r.ok) setLogs(d.logs); else setErr(d.error) }), 250); return () => clearTimeout(t) }, [action])
  return (
    <div className="space-y-4 p-6"><h1 className="text-2xl font-semibold">Audit logs</h1>
      <p className="text-sm text-muted-foreground">Append-only. Filter by action prefix, e.g. <code>finance.</code>, <code>role.</code>, <code>permission.</code>, <code>application.</code></p>
      <input aria-label="Action prefix" placeholder="Action prefix" className="w-64 rounded-md border px-3 py-2 text-sm" value={action} onChange={(e) => setAction(e.target.value)} />
      {err && <p role="alert" className="text-red-700">{err}</p>}
      {logs.length === 0 ? <p className="text-muted-foreground">No entries.</p> : <ul className="divide-y border-y text-sm">{logs.map((l) => (
        <li key={l.id} className="py-2"><button className="flex w-full justify-between gap-3 text-left" onClick={() => setOpen(open === l.id ? null : l.id)} aria-expanded={open === l.id}><span><span className="font-mono text-xs">{l.action}</span> · {l.entityType}</span><span className="text-muted-foreground">{l.user?.email ?? 'system'} · {new Date(l.createdAt).toLocaleString()}</span></button>
          {open === l.id && <pre className="mt-2 overflow-x-auto rounded bg-slate-50 p-2 text-xs">{l.entityId ? `id: ${l.entityId}\n` : ''}{l.changes ?? '—'}</pre>}</li>))}</ul>}
    </div>
  )
}
