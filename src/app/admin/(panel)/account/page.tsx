'use client'
import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Button } from '@/components/ui/button'

export default function AccountPage() {
  const [cur, setCur] = useState(''); const [next, setNext] = useState(''); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [mfa, setMfa] = useState<boolean | null>(null); const [setup, setSetup] = useState<{ secret: string; qr: string } | null>(null); const [code, setCode] = useState(''); const [pw, setPw] = useState('')
  useEffect(() => { fetch('/api/account/mfa').then((r) => r.json()).then((d) => setMfa(d.enabled)) }, [])
  const post = async (url: string, body: unknown) => { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return { ok: r.ok, d: await r.json() } }
  const cls = 'w-full rounded-md border px-3 py-2 text-sm'
  return (
    <div className="max-w-xl space-y-10 p-6"><h1 className="text-2xl font-semibold">My account</h1>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); const { ok, d } = await post('/api/account/password', { current: cur, next }); setMsg({ ok, text: ok ? d.message : Array.isArray(d.details) ? d.details.map((x: { message: string }) => x.message).join(' ') : d.error }); if (ok) { setCur(''); setNext('') } }}>
        <h2 className="font-medium">Change password</h2><label className="block text-sm">Current password<input required type="password" autoComplete="current-password" className={cls} value={cur} onChange={(e) => setCur(e.target.value)} /></label>
        <label className="block text-sm">New password (12+ characters)<input required minLength={12} type="password" autoComplete="new-password" className={cls} value={next} onChange={(e) => setNext(e.target.value)} /></label><Button type="submit">Change password</Button></form>
      <section className="space-y-3"><h2 className="font-medium">Multi-factor authentication</h2>
        {mfa === null ? <p>Loading…</p> : mfa ? (<><p className="text-sm text-emerald-800">Enabled. You need an authentication code to sign in.</p>
          <input aria-label="Password" type="password" placeholder="Password" className={cls} value={pw} onChange={(e) => setPw(e.target.value)} /><input aria-label="Authentication code" inputMode="numeric" placeholder="Current 6-digit code" className={cls} value={code} onChange={(e) => setCode(e.target.value)} />
          <Button variant="destructive" onClick={async () => { const { ok, d } = await post('/api/account/mfa', { action: 'disable', password: pw, code }); setMsg({ ok, text: ok ? 'MFA disabled.' : d.error }); if (ok) { setMfa(false); setPw(''); setCode('') } }}>Disable MFA</Button></>)
          : !setup ? <Button onClick={async () => { const { ok, d } = await post('/api/account/mfa', { action: 'start' }); if (ok) setSetup({ secret: d.secret, qr: await QRCode.toDataURL(d.otpauth, { width: 240 }) }); else setMsg({ ok, text: d.error }) }}>Set up authenticator app</Button>
          : (<div className="space-y-3 text-sm"><p>Scan this QR code with an authenticator app (Google Authenticator, Microsoft Authenticator, Authy…), or enter the key manually: <code className="break-all">{setup.secret}</code></p>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={setup.qr} alt="MFA QR code" width={200} height={200} />
            <input aria-label="Code from app" inputMode="numeric" placeholder="6-digit code from the app" className={cls} value={code} onChange={(e) => setCode(e.target.value)} />
            <Button onClick={async () => { const { ok, d } = await post('/api/account/mfa', { action: 'enable', code }); setMsg({ ok, text: ok ? 'MFA enabled.' : d.error }); if (ok) { setMfa(true); setSetup(null); setCode('') } }}>Confirm and enable</Button></div>)}
      </section>
    </div>
  )
}
