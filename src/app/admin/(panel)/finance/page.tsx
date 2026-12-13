'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type Summary = { totalSubmissions: number; awaitingVerification: number; verified: number; rejected: number; verifiedRevenue: number; revenueByProgram: { title: string; currency: string; total: number; verified: number; pending: number }[]; revenueByMethod: Record<string, number>; recentInvoices: { id: string; invoiceNumber: string; applicantName: string; totalAmount: number; currency: string }[] }
type Row = { id: string; amount: number; amountRequired: number | null; currency: string; transactionId: string; paymentDate: string; status: string; createdAt: string; paymentMethod: { name: string }; proofs: { id: string }[]; assignee: { firstName: string | null; lastName: string | null; email: string } | null; submission: { referenceNumber: string; applicantName: string; program: { title: string } | null } }
type Detail = {
  id: string; amount: number; amountRequired: number | null; currency: string; transactionId: string; paymentDate: string; status: string; rejectionReason: string | null
  assignee: { id: string; firstName: string | null; lastName: string | null; email: string } | null
  paymentMethod: { name: string; accountNumber: string }; proofs: { id: string; fileName: string; mimeType: string }[]
  verificationHistory: { id: string; previousStatus: string; newStatus: string; notes: string; verifiedAt: string; verifier: { firstName: string | null; lastName: string | null; email: string } | null }[]
  financialTransaction: { invoice: { id: string; invoiceNumber: string } | null } | null
  submission: { referenceNumber: string; applicantName: string; applicantEmail: string; applicantPhone: string | null; program: { title: string } | null }
}

const LABEL: Record<string, string> = { AwaitingVerification: 'Awaiting verification', UnderReview: 'Under review', Verified: 'Verified', Rejected: 'Rejected', AdditionalInfoRequired: 'Info required', Refunded: 'Refunded', Reversed: 'Reversed' }
const TONE: Record<string, string> = { Verified: 'bg-emerald-100 text-emerald-900', Rejected: 'bg-red-100 text-red-900', AwaitingVerification: 'bg-amber-100 text-amber-900', UnderReview: 'bg-sky-100 text-sky-900', AdditionalInfoRequired: 'bg-orange-100 text-orange-900', Refunded: 'bg-slate-200 text-slate-800', Reversed: 'bg-slate-200 text-slate-800' }
const money = (n: number, c: string) => `${c} ${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export default function FinancePage() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [rows, setRows] = useState<Row[]>([])
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [open, setOpen] = useState<Detail | null>(null)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [shortfall, setShortfall] = useState<string | null>(null)
  const [officers, setOfficers] = useState<{ id: string; firstName: string | null; lastName: string | null; email: string }[]>([])
  const [info, setInfo] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [s, p] = await Promise.all([
        fetch('/api/finance/summary'), fetch(`/api/payments?${new URLSearchParams({ ...(status ? { status } : {}), ...(q ? { q } : {}) })}`),
      ])
      if (p.status === 403 || p.status === 401) throw new Error('You do not have access to payment records.')
      if (s.ok) setSummary(await s.json())
      setRows((await p.json()).payments ?? [])
    } catch (e) { setError((e as Error).message) } finally { setLoading(false) }
  }, [status, q])
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])

  const openDetail = async (id: string) => {
    setReason(''); setActionError(''); setShortfall(null); setInfo('')
    const r = await fetch(`/api/payments/${id}`)
    if (r.ok) setOpen((await r.json()).payment)
    fetch('/api/payments/' + id + '/assign').then((x) => (x.ok ? x.json() : { officers: [] })).then((d) => setOfficers(d.officers ?? []))
  }

  const act = async (action: string, acknowledgeShortfall = false) => {
    if (!open) return
    setBusy(true); setActionError('')
    const r = await fetch(`/api/payments/${open.id}/verify`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, reason: reason || undefined, notes: reason || undefined, acknowledgeShortfall }) })
    const d = await r.json()
    setBusy(false)
    if (!r.ok) { if (d.details?.code === 'SHORTFALL') setShortfall(d.error); else setActionError(d.error || 'Action failed'); return }
    setShortfall(null)
    const n = d.notified as string
    setInfo(n === 'sent' ? 'Applicant was emailed.' : n === 'skipped_no_provider' ? 'No email provider is configured, so the applicant was NOT emailed. Contact them on WhatsApp or by email yourself.' : n === 'off' ? 'Automatic emails are turned off for this program; the applicant was not emailed.' : n === 'failed' ? 'Email sending failed; the applicant was NOT emailed.' : '')
    const keep = open.id; await openDetail(keep); load()
  }

  const assign = async (userId: string) => { if (!open) return; await fetch(`/api/payments/${open.id}/assign`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: userId || null }) }); openDetail(open.id); load() }
  const genInvoice = async () => { if (!open) return; const r = await fetch('/api/invoices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paymentId: open.id }) }); const d = await r.json(); setInfo(r.ok ? `Invoice ${d.invoice.invoiceNumber} generated.` : d.error); openDetail(open.id) }

  const canAct = open && ['AwaitingVerification', 'UnderReview', 'AdditionalInfoRequired'].includes(open.status)
  const who = (v: Detail['verificationHistory'][number]['verifier']) => (v ? `${v.firstName ?? ''} ${v.lastName ?? ''}`.trim() || v.email : 'System / applicant')

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">Finance</h1><p className="text-sm text-muted-foreground">Submitted payments are claims. Only verified payments count as revenue.</p></div>
        <Link href="/admin/finance/invoices" className="text-sm underline">Invoices →</Link>
      </div>

      {summary && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {[['Submissions', summary.totalSubmissions], ['Awaiting verification', summary.awaitingVerification], ['Verified', summary.verified], ['Rejected', summary.rejected]].map(([k, v]) => (
              <div key={k as string} className="border-l-2 border-emerald-700 pl-3"><div className="text-2xl font-semibold">{v}</div><div className="text-xs text-muted-foreground">{k}</div></div>
            ))}
            <div className="border-l-2 border-amber-500 pl-3"><div className="text-2xl font-semibold">{summary.revenueByProgram.length ? summary.revenueByProgram.map((r) => money(r.verified, r.currency)).join(' · ') : '—'}</div><div className="text-xs text-muted-foreground">Verified revenue</div></div>
          </div>
          {summary.revenueByProgram.length > 0 && (
            <Table><TableHeader><TableRow><TableHead>Program</TableHead><TableHead>Submissions</TableHead><TableHead>Verified</TableHead><TableHead>Pending (claimed)</TableHead></TableRow></TableHeader>
              <TableBody>{summary.revenueByProgram.map((r) => <TableRow key={r.title + r.currency}><TableCell>{r.title}</TableCell><TableCell>{r.total}</TableCell><TableCell>{money(r.verified, r.currency)}</TableCell><TableCell className="text-muted-foreground">{money(r.pending, r.currency)}</TableCell></TableRow>)}</TableBody></Table>
          )}
        </>
      )}

      <div className="flex flex-wrap gap-3">
        <input aria-label="Search" placeholder="Search name, reference, transaction ID" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-64 rounded-md border px-3 py-2 text-sm" />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-md border px-3 py-2 text-sm">
          <option value="">All statuses</option>{Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-red-800">{error}</p>}
      {loading ? <p role="status">Loading…</p> : rows.length === 0 ? <p className="text-muted-foreground">No payment submissions match.</p> : (
        <Table>
          <TableHeader><TableRow><TableHead>Applicant</TableHead><TableHead>Reference</TableHead><TableHead>Program</TableHead><TableHead>Method</TableHead><TableHead>Claimed</TableHead><TableHead>Transaction ID</TableHead><TableHead>Status</TableHead><TableHead>Assigned</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>{rows.map((p) => (
            <TableRow key={p.id}>
              <TableCell>{p.submission.applicantName}</TableCell><TableCell className="font-mono text-xs">{p.submission.referenceNumber}</TableCell><TableCell>{p.submission.program?.title ?? '—'}</TableCell>
              <TableCell>{p.paymentMethod.name}</TableCell><TableCell>{money(p.amount, p.currency)}</TableCell><TableCell className="font-mono text-xs">{p.transactionId || '—'}</TableCell>
              <TableCell><Badge className={TONE[p.status]}>{LABEL[p.status] ?? p.status}</Badge></TableCell>
              <TableCell className="text-sm">{p.assignee ? `${p.assignee.firstName ?? ''} ${p.assignee.lastName ?? ''}`.trim() || p.assignee.email : '—'}</TableCell>
              <TableCell><Button size="sm" variant="outline" onClick={() => openDetail(p.id)}>Review</Button></TableCell>
            </TableRow>))}</TableBody>
        </Table>
      )}

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {open && (<>
            <DialogHeader><DialogTitle>{open.submission.applicantName} · <span className="font-mono text-sm">{open.submission.referenceNumber}</span></DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div><span className="text-muted-foreground">Program</span><br />{open.submission.program?.title ?? '—'}</div>
              <div><span className="text-muted-foreground">Status</span><br /><Badge className={TONE[open.status]}>{LABEL[open.status] ?? open.status}</Badge></div>
              <div><span className="text-muted-foreground">Claimed amount</span><br />{money(open.amount, open.currency)}</div>
              <div><span className="text-muted-foreground">Required amount</span><br />{open.amountRequired != null ? money(open.amountRequired, open.currency) : '—'}</div>
              <div><span className="text-muted-foreground">Method</span><br />{open.paymentMethod.name}</div>
              <div><span className="text-muted-foreground">Transaction ID</span><br /><span className="font-mono">{open.transactionId || '—'}</span></div>
              <div><span className="text-muted-foreground">Payment date</span><br />{open.paymentDate.slice(0, 10)}</div>
              <div><span className="text-muted-foreground">Contact</span><br />{open.submission.applicantEmail}{open.submission.applicantPhone ? ` · ${open.submission.applicantPhone}` : ''}</div>
            </div>

            <div className="mt-4"><h3 className="mb-2 text-sm font-medium">Proof of payment</h3>
              {open.proofs.length === 0 && <p className="text-sm text-muted-foreground">No proof uploaded.</p>}
              {open.proofs.map((pr) => (
                <div key={pr.id} className="mb-3">
                  {pr.mimeType.startsWith('image/')
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={`/api/payments/${open.id}/proofs/${pr.id}`} alt={`Proof: ${pr.fileName}`} className="max-h-80 rounded border" />
                    : <p className="text-sm">{pr.fileName} (PDF)</p>}
                  <div className="mt-1 flex gap-3 text-sm"><a className="underline" href={`/api/payments/${open.id}/proofs/${pr.id}`} target="_blank" rel="noreferrer">Open</a><a className="underline" href={`/api/payments/${open.id}/proofs/${pr.id}?download=1`}>Download</a></div>
                </div>))}
            </div>

            {open.rejectionReason && <p className="rounded-md bg-red-50 p-3 text-sm text-red-900">Rejection reason: {open.rejectionReason}</p>}
            {open.financialTransaction?.invoice && <p className="text-sm">Invoice issued: <Link className="underline" href="/admin/finance/invoices">{open.financialTransaction.invoice.invoiceNumber}</Link></p>}

            {canAct && (
              <div className="mt-4 space-y-3 border-t pt-4">
                <p className="text-xs text-muted-foreground">Check the transaction in the payment provider before verifying. An uploaded screenshot alone is not verification.</p>
                <Textarea aria-label="Notes or reason" placeholder="Verification notes (required for reject / request info)" value={reason} onChange={(e) => setReason(e.target.value)} />
                {shortfall && <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">{shortfall}<div className="mt-2"><Button size="sm" onClick={() => act('verify', true)} disabled={busy}>Accept shortfall and verify</Button></div></div>}
                {actionError && <p role="alert" className="text-sm text-red-700">{actionError}</p>}
                <div className="flex flex-wrap gap-2">
                  {open.status !== 'UnderReview' && <Button variant="outline" disabled={busy} onClick={() => act('start_review')}>Mark under review</Button>}
                  <Button disabled={busy} onClick={() => act('verify')}>Verify payment</Button>
                  <Button variant="outline" disabled={busy} onClick={() => act('request_info')}>Request more info</Button>
                  <Button variant="destructive" disabled={busy} onClick={() => act('reject')}>Reject</Button>
                </div>
              </div>)}
            {info && <p role="status" className="rounded-md bg-slate-100 p-2 text-sm">{info}</p>}
            <label className="mt-3 block text-sm">Assigned finance officer<select className="mt-1 w-full rounded-md border px-2 py-1.5" value={open.assignee?.id ?? ''} onChange={(e) => assign(e.target.value)}><option value="">Unassigned</option>{officers.map((o) => <option key={o.id} value={o.id}>{`${o.firstName ?? ''} ${o.lastName ?? ''}`.trim() || o.email}</option>)}</select></label>
            {open.status === 'Verified' && (<div className="mt-3 space-y-2 border-t pt-3">
              {!open.financialTransaction?.invoice && <Button size="sm" variant="outline" onClick={genInvoice}>Generate invoice</Button>}
              <Textarea aria-label="Reason" placeholder="Reason (required for refund / reversal)" value={reason} onChange={(e) => setReason(e.target.value)} />
              {actionError && <p role="alert" className="text-sm text-red-700">{actionError}</p>}
              <div className="flex gap-2"><Button size="sm" variant="outline" disabled={busy} onClick={() => act('refund')}>Mark refunded</Button><Button size="sm" variant="destructive" disabled={busy} onClick={() => act('reverse')}>Reverse payment</Button></div>
              <p className="text-xs text-muted-foreground">Refunds and reversals void the receipt and keep the full history; nothing is deleted.</p></div>)}
            {!canAct && actionError && <p role="alert" className="text-sm text-red-700">{actionError}</p>}

            <div className="mt-4 border-t pt-4"><h3 className="mb-2 text-sm font-medium">History (append-only)</h3>
              <ol className="space-y-2 text-sm">{open.verificationHistory.map((h) => (
                <li key={h.id}><span className="text-muted-foreground">{new Date(h.verifiedAt).toLocaleString()}</span> — {LABEL[h.previousStatus] ?? h.previousStatus} → <strong>{LABEL[h.newStatus] ?? h.newStatus}</strong> by {who(h.verifier)}<br /><span className="text-muted-foreground">{h.notes}</span></li>))}</ol>
            </div>
          </>)}
        </DialogContent>
      </Dialog>
    </div>
  )
}
