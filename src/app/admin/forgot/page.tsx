'use client'
import { useState } from 'react'
import Link from 'next/link'
export default function ForgotPage() {
  const [email, setEmail] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); const r = await fetch('/api/recovery/forgot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }); const d = await r.json(); setBusy(false); setMsg(r.ok ? d.message : d.error) }
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4"><form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg border bg-white p-6">
      <h1 className="text-xl font-semibold">Reset your password</h1>
      <label className="block text-sm font-medium">Email<input required type="email" className="mt-1 w-full rounded-md border px-3 py-3 font-normal" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      {msg && <p role="status" className="rounded-md bg-slate-100 p-3 text-sm">{msg}</p>}
      <button disabled={busy} className="min-h-12 w-full rounded-md bg-emerald-800 text-white disabled:opacity-50">Send reset link</button><p className="text-center text-sm"><Link className="underline" href="/admin/login">Back to sign-in</Link></p></form></main>
  )
}
