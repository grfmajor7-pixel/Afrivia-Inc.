'use client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export default function PaymentProofPage() {
  const [methods, setMethods] = useState<{ id: string; name: string }[]>([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { fetch('/api/public/payment-proof').then(r => r.json()).then(d => setMethods(d.methods ?? [])).catch(() => setMessage('Could not load payment methods')) }, [])
  const box = 'mt-1 w-full rounded-md border bg-background p-2'
  return (
    <form className="container mx-auto max-w-lg space-y-3 px-4 py-12" onSubmit={async e => {
      e.preventDefault(); setBusy(true)
      const res = await fetch('/api/public/payment-proof', { method: 'POST', body: new FormData(e.currentTarget) })
      setMessage(res.ok ? 'Received. Our finance team will verify it.' : (await res.json()).error); setBusy(false)
    }}>
      <h1 className="text-3xl font-bold">Upload payment proof</h1>
      {[['referenceNumber', 'Application reference', 'text'], ['email', 'Email used to apply', 'email'], ['amount', 'Amount paid', 'number'], ['transactionId', 'Transaction ID', 'text'], ['paymentDate', 'Payment date', 'date']].map(([n, l, t]) => <label key={n} className="block">{l}<input name={n} type={t} step="any" required className={box} /></label>)}
      <label className="block">Payment method<select name="paymentMethodId" required className={box}>{methods.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
      <label className="block">Proof (PNG, JPG or PDF)<input name="file" type="file" accept=".png,.jpg,.jpeg,.pdf" required className={box} /></label>
      {message && <p role="status">{message}</p>}
      <Button type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Submit'}</Button>
    </form>
  )
}
