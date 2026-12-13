'use client'
import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
function Inner() {
  const token = useSearchParams().get('token') ?? ''
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const submit = async (e: React.FormEvent) => { e.preventDefault(); if (pw !== pw2) return setMsg({ ok: false, text: 'Passwords do not match.' }); const r = await fetch('/api/recovery/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password: pw }) }); const d = await r.json(); setMsg(r.ok ? { ok: true, text: 'Password updated. You can sign in now.' } : { ok: false, text: Array.isArray(d.details) ? d.details.map((x: { message: string }) => x.message).join(' ') : d.error }) }
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4"><form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg border bg-white p-6">
      <h1 className="text-xl font-semibold">Choose a new password</h1>
      <label className="block text-sm font-medium">New password (12+ characters)<input required minLength={12} type="password" autoComplete="new-password" className="mt-1 w-full rounded-md border px-3 py-3 font-normal" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
      <label className="block text-sm font-medium">Confirm password<input required type="password" autoComplete="new-password" className="mt-1 w-full rounded-md border px-3 py-3 font-normal" value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      <button className="min-h-12 w-full rounded-md bg-emerald-800 text-white">Update password</button><p className="text-center text-sm"><Link className="underline" href="/admin/login">Go to sign-in</Link></p></form></main>
  )
}
export default function Page() { return <Suspense><Inner /></Suspense> }
