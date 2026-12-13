'use client'
import { ResourceManager, type FieldConfig } from '@/components/admin/resource-manager'
import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const fields: FieldConfig[] = [
  { name: 'name', label: 'Method name', type: 'text', required: true, help: 'e.g. Mobile Money, Bank Transfer' },
  { name: 'provider', label: 'Provider', type: 'text', required: true },
  { name: 'accountNumber', label: 'Account / wallet number', type: 'text', required: true },
  { name: 'accountHolder', label: 'Account holder', type: 'text', nullable: true },
  { name: 'bankName', label: 'Bank name (if applicable)', type: 'text', nullable: true },
  { name: 'currency', label: 'Currency', type: 'text', required: true },
  { name: 'paymentInstructions', label: 'Instructions shown to applicants', type: 'textarea', required: true },
  { name: 'requiresReference', label: 'Transaction reference required', type: 'boolean' },
  { name: 'requiresProof', label: 'Proof of payment required', type: 'boolean' },
  { name: 'isActive', label: 'Active', type: 'boolean' },
]
function Assigner() {
  const [programs, setPrograms] = useState<any[]>([]); const [methods, setMethods] = useState<any[]>([]); const [msg, setMsg] = useState('')
  const load = async () => { const [p, m] = await Promise.all([fetch('/api/programs?include=methods'), fetch('/api/payment-methods')]); if (p.ok) setPrograms((await p.json()).programs); if (m.ok) setMethods((await m.json()).paymentMethods) }
  useEffect(() => { load() }, [])
  const toggle = async (programId: string, methodId: string, on: boolean) => {
    const cur = methods.filter((m) => m.programAssignments.some((a: any) => a.program.id === programId)).map((m) => m.id)
    const next = on ? [...cur, methodId] : cur.filter((x: string) => x !== methodId)
    const r = await fetch(`/api/programs/${programId}/payment-methods`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ methodIds: next }) })
    setMsg(r.ok ? 'Assignment saved' : (await r.json()).error); if (r.ok) load()
  }
  return (
    <div className="space-y-2 p-6 pt-0"><h2 className="text-lg font-medium">Assign to programs</h2>{msg && <p role="status" className="text-sm">{msg}</p>}
      {programs.map((p) => <fieldset key={p.id} className="text-sm"><legend className="font-medium">{p.title}</legend><div className="flex flex-wrap gap-4">{methods.filter((m) => m.isActive).map((m) => <label key={m.id} className="flex items-center gap-1"><input type="checkbox" checked={m.programAssignments.some((a: any) => a.program.id === p.id)} onChange={(e) => toggle(p.id, m.id, e.target.checked)} />{m.name} ({m.accountNumber})</label>)}</div></fieldset>)}
      <Button variant="outline" size="sm" onClick={load}>Refresh</Button></div>)
}

export default function PaymentMethodsPage() {
  return <><ResourceManager title="Payment methods" endpoint="/api/payment-methods" listKey="paymentMethods" fields={fields} deleteLabel="Delete / deactivate"
    intro="Edits to account details change what applicants see immediately and are recorded in the audit log. Assign methods to programs below."
    columns={[{ label: 'Method', render: (r) => <strong>{r.name}</strong> }, { label: 'Account', render: (r) => <>{r.accountNumber}<br /><span className="text-xs text-muted-foreground">{r.accountHolder}</span></> }, { label: 'Currency', render: (r) => r.currency },
      { label: 'Programs', render: (r) => r.programAssignments?.map((a: any) => a.program.title).join(', ') || '—' }, { label: 'Status', render: (r) => <Badge variant="outline">{r.isActive ? 'Active' : 'Inactive'}</Badge> }]} /><Assigner /></>
}
