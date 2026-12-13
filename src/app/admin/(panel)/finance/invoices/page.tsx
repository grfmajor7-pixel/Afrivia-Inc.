'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type Inv = { id: string; invoiceNumber: string; applicantName: string; applicantEmail: string; programName: string; totalAmount: number; currency: string; status: string; issuedAt: string; referenceNumber: string; deliveryRecords: { deliveryChannel: string; status: string; createdAt: string }[]; transaction: { paymentSubmission: { submission: { applicantPhone: string | null } } } | null }

const waLink = (phone: string | null, inv: Inv) => {
  const digits = (phone ?? '').replace(/\D/g, '')
  const text = `Hello ${inv.applicantName}, your AFRIVIA payment receipt ${inv.invoiceNumber} (${inv.currency} ${inv.totalAmount.toFixed(2)}) is ready. We will share the PDF with you here.`
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}
const mailLink = (inv: Inv) => `mailto:${inv.applicantEmail}?subject=${encodeURIComponent(`AFRIVIA payment receipt ${inv.invoiceNumber}`)}&body=${encodeURIComponent(`Hello ${inv.applicantName},\n\nPlease find attached your payment receipt ${inv.invoiceNumber} for ${inv.programName}.\n\nAFRIVIA INC.`)}`

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Inv[]>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const reissue = async (inv: Inv) => { const reason = window.prompt(`Reason for reissuing ${inv.invoiceNumber} (required):`); if (!reason) return; const r = await fetch(`/api/invoices/${inv.id}/reissue`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason }) }); const d = await r.json(); setMsg(r.ok ? `Reissued as ${d.invoiceNumber}; the old invoice is marked Superseded.` : d.error); if (r.ok) load() }

  const load = useCallback(async () => {
    setLoading(true)
    const r = await fetch(`/api/invoices?${new URLSearchParams(q ? { q } : {})}`)
    if (r.ok) setInvoices((await r.json()).invoices); else setMsg((await r.json()).error || 'Cannot load invoices')
    setLoading(false)
  }, [q])
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])

  // Opening WhatsApp/mail is NOT delivery. The officer records what actually happened.
  const record = async (inv: Inv, channel: 'WhatsApp' | 'Email' | 'Other', status: 'Prepared' | 'Sent') => {
    const r = await fetch(`/api/invoices/${inv.id}/delivery`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channel, status }) })
    setMsg(r.ok ? `Recorded: ${channel} — ${status} (${inv.invoiceNumber})` : (await r.json()).error); if (r.ok) load()
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Invoices & receipts</h1><Link href="/admin/finance" className="text-sm underline">← Finance</Link></div>
      <p className="text-sm text-muted-foreground">Receipts are generated automatically when a payment is verified. Sharing opens WhatsApp or your mail app; mark it as sent once you have actually sent it.</p>
      <input aria-label="Search invoices" placeholder="Search invoice no., name or reference" value={q} onChange={(e) => setQ(e.target.value)} className="w-full max-w-md rounded-md border px-3 py-2 text-sm" />
      {msg && <p role="status" className="rounded-md bg-slate-100 p-2 text-sm">{msg}</p>}
      {loading ? <p>Loading…</p> : invoices.length === 0 ? <p className="text-muted-foreground">No invoices yet. They appear after payments are verified.</p> : (
        <Table>
          <TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Applicant</TableHead><TableHead>Program</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Last delivery</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
          <TableBody>{invoices.map((inv) => {
            const last = inv.deliveryRecords[0]
            return (
              <TableRow key={inv.id}>
                <TableCell className="font-mono text-xs">{inv.invoiceNumber}</TableCell><TableCell>{inv.applicantName}</TableCell><TableCell>{inv.programName}</TableCell>
                <TableCell>{inv.currency} {inv.totalAmount.toFixed(2)}</TableCell><TableCell><Badge>{inv.status}</Badge></TableCell>
                <TableCell className="text-sm">{last ? `${last.deliveryChannel}: ${last.status}` : 'Not recorded'}</TableCell>
                <TableCell><div className="flex flex-wrap gap-2 text-sm">
                  <a className="underline" href={`/api/invoices/${inv.id}/pdf`}>PDF</a>
                  <a className="underline" target="_blank" rel="noreferrer" href={waLink(inv.transaction?.paymentSubmission.submission.applicantPhone ?? null, inv)} onClick={() => record(inv, 'WhatsApp', 'Prepared')}>WhatsApp</a>
                  <a className="underline" href={mailLink(inv)} onClick={() => record(inv, 'Email', 'Prepared')}>Email</a>
                  {inv.status === 'Paid' && <Button size="xs" variant="outline" onClick={() => reissue(inv)}>Reissue</Button>}
                  <Button size="xs" variant="outline" onClick={() => record(inv, last?.deliveryChannel === 'Email' ? 'Email' : 'WhatsApp', 'Sent')}>Mark sent</Button>
                </div></TableCell>
              </TableRow>)
          })}</TableBody>
        </Table>)}
    </div>
  )
}
