'use client'

import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

type Cand = { id: string; reference: string; name: string; phone: string | null; status: string; payment: string | null; days: string[]; times: string[]; group: string | null }
type Group = { id: string; name: string; days: string; timeSlot: string; capacity: number; startDate: string; endDate: string; members: { id: string; applicantName: string; applicantPhone: string | null; referenceNumber: string }[] }
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function ClassPlanner({ programId, slots }: { programId: string; slots: string[] }) {
  const [cands, setCands] = useState<Cand[]>([]); const [groups, setGroups] = useState<Group[]>([]); const [day, setDay] = useState(''); const [slot, setSlot] = useState('')
  const [sel, setSel] = useState<Set<string>>(new Set()); const [target, setTarget] = useState(''); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [g, setG] = useState({ name: '', days: [] as string[], timeSlot: '', capacity: 20, startDate: '', endDate: '' })

  const load = useCallback(async () => {
    const [c, gr] = await Promise.all([fetch(`/api/scheduling/candidates?${new URLSearchParams({ programId, ...(day && { day }), ...(slot && { slot }) })}`), fetch(`/api/scheduling/groups?programId=${programId}`)])
    if (c.ok) setCands((await c.json()).candidates); if (gr.ok) setGroups((await gr.json()).groups)
  }, [programId, day, slot])
  useEffect(() => { setSel(new Set()); load() }, [load])

  const call = async (url: string, method: string, body?: unknown, ok = 'Saved') => { const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); const d = await r.json().catch(() => ({})); setMsg({ ok: r.ok, text: r.ok ? ok : d.error }); if (r.ok) load(); return r.ok }
  const cls = 'rounded-md border px-3 py-2 text-sm'
  const wa = (m: Group['members'][number], grp: Group) => `https://wa.me/${(m.applicantPhone ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${m.applicantName}, your AFRIVIA class has been scheduled: ${grp.name} — ${grp.days}, ${grp.timeSlot}, starting ${grp.startDate.slice(0, 10)}. Please reply to confirm you can attend.`)}`

  return (
    <div className="space-y-8">
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}
      <section><h2 className="mb-2 text-lg font-medium">Class groups</h2>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); if (await call('/api/scheduling/groups', 'POST', { programId, ...g }, 'Class group created')) setG({ name: '', days: [], timeSlot: '', capacity: 20, startDate: '', endDate: '' }) }}>
          <input required aria-label="Group name" placeholder="Group name (e.g. Evening A)" className={cls} value={g.name} onChange={(e) => setG({ ...g, name: e.target.value })} />
          <input required aria-label="Time slot" placeholder="Class time (e.g. 5:00–7:00 pm)" list="slots" className={cls} value={g.timeSlot} onChange={(e) => setG({ ...g, timeSlot: e.target.value })} /><datalist id="slots">{slots.map((s) => <option key={s} value={s} />)}</datalist>
          <fieldset className="flex flex-wrap gap-2 text-sm sm:col-span-2"><legend className="mb-1 font-medium">Class days</legend>{DAYS.map((d) => <label key={d} className="flex items-center gap-1"><input type="checkbox" checked={g.days.includes(d)} onChange={(e) => setG({ ...g, days: e.target.checked ? [...g.days, d] : g.days.filter((x) => x !== d) })} />{d}</label>)}</fieldset>
          <label className="text-sm">Capacity<input type="number" min={1} className={`${cls} w-full`} value={g.capacity} onChange={(e) => setG({ ...g, capacity: Number(e.target.value) })} /></label>
          <div className="grid grid-cols-2 gap-2"><label className="text-sm">Starts<input required type="date" className={`${cls} w-full`} value={g.startDate} onChange={(e) => setG({ ...g, startDate: e.target.value })} /></label><label className="text-sm">Ends<input required type="date" className={`${cls} w-full`} value={g.endDate} onChange={(e) => setG({ ...g, endDate: e.target.value })} /></label></div>
          <Button type="submit" disabled={g.days.length === 0}>Create group</Button></form>
        <ul className="mt-4 space-y-3">{groups.map((grp) => (
          <li key={grp.id} className="rounded-md border p-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><strong>{grp.name}</strong><span className="text-muted-foreground">{grp.days} · {grp.timeSlot} · {grp.members.length}/{grp.capacity} places · {grp.startDate.slice(0, 10)} → {grp.endDate.slice(0, 10)}</span>
            <button className="text-red-700 underline" onClick={() => { if (confirm(`Delete group “${grp.name}”? Members are unassigned, not deleted.`)) call(`/api/scheduling/groups/${grp.id}`, 'DELETE', undefined, 'Group deleted') }}>Delete</button></div>
            {grp.members.length > 0 && <ul className="mt-2 divide-y">{grp.members.map((m) => <li key={m.id} className="flex items-center justify-between py-1"><span>{m.applicantName} <span className="font-mono text-xs text-muted-foreground">{m.referenceNumber}</span></span>
              <span className="flex gap-3">{m.applicantPhone && <a className="underline" target="_blank" rel="noreferrer" href={wa(m, grp)}>Send schedule (WhatsApp)</a>}<button className="underline" onClick={() => call(`/api/scheduling/groups/${grp.id}`, 'POST', { submissionIds: [m.id], remove: true }, 'Removed from group')}>Remove</button></span></li>)}</ul>}
          </li>))}</ul>
        {groups.length > 0 && <p className="mt-2 text-xs text-muted-foreground">“Send schedule” opens WhatsApp with a prepared message. It does not send anything automatically, so confirm the message was actually sent.</p>}
      </section>

      <section><h2 className="mb-2 text-lg font-medium">Candidates by availability</h2>
        <div className="mb-3 flex flex-wrap items-end gap-3"><label className="text-sm">Day<br /><select className={cls} value={day} onChange={(e) => setDay(e.target.value)}><option value="">Any</option>{DAYS.map((d) => <option key={d}>{d}</option>)}</select></label>
          <label className="text-sm">Time<br /><select className={cls} value={slot} onChange={(e) => setSlot(e.target.value)}><option value="">Any</option>{slots.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label className="text-sm">Assign selected to<br /><select className={cls} value={target} onChange={(e) => setTarget(e.target.value)}><option value="">Choose group…</option>{groups.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.members.length}/{x.capacity})</option>)}</select></label>
          <Button disabled={!target || sel.size === 0} onClick={() => call(`/api/scheduling/groups/${target}`, 'POST', { submissionIds: [...sel] }, `${sel.size} candidate(s) assigned`)}>Assign {sel.size || ''}</Button></div>
        {cands.length === 0 ? <p className="text-sm text-muted-foreground">No candidates match.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground"><th className="w-8" /><th>Applicant</th><th>Preferred days</th><th>Preferred times</th><th>Payment</th><th>Group</th></tr></thead>
            <tbody>{cands.map((c) => <tr key={c.id} className="border-t"><td><input aria-label={`Select ${c.name}`} type="checkbox" checked={sel.has(c.id)} onChange={(e) => setSel((s) => { const n = new Set(s); e.target.checked ? n.add(c.id) : n.delete(c.id); return n })} /></td><td className="py-1.5">{c.name}<br /><span className="font-mono text-xs text-muted-foreground">{c.reference}</span></td><td>{c.days.join(', ') || '—'}</td><td>{c.times.join(', ') || '—'}</td><td>{c.payment ?? '—'}</td><td>{c.group ?? '—'}</td></tr>)}</tbody></table></div>)}
        <p className="mt-2 text-xs text-muted-foreground">Availability is what applicants prefer, not a confirmed timetable. Consider payment status before assigning a place.</p>
      </section>
    </div>
  )
}
