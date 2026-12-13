'use client'

import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

type Role = { id: string; name: string; description: string | null; isActive: boolean; isSystem: boolean; permissions: { permission: { id: string; identifier: string } }[]; _count: { users: number } }
type Perm = { id: string; identifier: string; name: string; category: string; description: string | null; isSystem: boolean; roles: { role: { id: string; name: string } }[] }
type User = { id: string; email: string; firstName: string | null; lastName: string | null; isActive: boolean; lastLoginAt: string | null; roles: { role: { id: string; name: string } }[] }
type Tab = 'users' | 'roles' | 'permissions'

async function call(url: string, method: string, body?: unknown) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  const d = await r.json().catch(() => ({}))
  return { ok: r.ok, data: d, error: d.error ? `${d.error}${Array.isArray(d.details) ? ': ' + d.details.map((x: { message: string }) => x.message).join(', ') : ''}` : '' }
}

export default function AccessPage() {
  const [tab, setTab] = useState<Tab>('users')
  const [users, setUsers] = useState<User[]>([]); const [roles, setRoles] = useState<Role[]>([]); const [perms, setPerms] = useState<Perm[]>([])
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [editRole, setEditRole] = useState<Role | null>(null)
  const [newUser, setNewUser] = useState({ email: '', firstName: '', lastName: '', password: '', roleId: '' })
  const [newRole, setNewRole] = useState({ name: '', description: '', duplicateFromId: '' })
  const [newPerm, setNewPerm] = useState({ identifier: '', name: '', category: '', description: '' })
  const [sel, setSel] = useState<Set<string>>(new Set())

  const load = useCallback(async () => {
    const [u, r, p] = await Promise.all([fetch('/api/users'), fetch('/api/roles'), fetch('/api/permissions')])
    if (u.ok) setUsers((await u.json()).users); if (r.ok) setRoles((await r.json()).roles); if (p.ok) setPerms((await p.json()).permissions)
  }, [])
  useEffect(() => { load() }, [load])
  const done = (res: { ok: boolean; error: string }, okText: string) => { setMsg({ ok: res.ok, text: res.ok ? okText : res.error }); if (res.ok) load(); return res.ok }

  const categories = [...new Set(perms.map((p) => p.category))]
  const startEdit = (r: Role) => { setEditRole(r); setSel(new Set(r.permissions.map((p) => p.permission.id))) }

  return (
    <div className="space-y-5 p-6">
      <h1 className="text-2xl font-semibold">Users & access</h1>
      <div role="tablist" className="flex gap-1 border-b">{(['users', 'roles', 'permissions'] as Tab[]).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm capitalize ${tab === t ? 'border-b-2 border-emerald-700 font-medium' : 'text-muted-foreground'}`}>{t}</button>)}</div>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}

      {tab === 'users' && (<>
        <form className="grid max-w-3xl grid-cols-2 gap-3" onSubmit={async (e) => { e.preventDefault(); if (done(await call('/api/users', 'POST', { email: newUser.email, firstName: newUser.firstName, lastName: newUser.lastName || undefined, password: newUser.password, roleIds: newUser.roleId ? [newUser.roleId] : [] }), 'User created')) setNewUser({ email: '', firstName: '', lastName: '', password: '', roleId: '' }) }}>
          <input required type="email" aria-label="Email" placeholder="Email" className="rounded-md border px-3 py-2 text-sm" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
          <input required aria-label="First name" placeholder="First name" className="rounded-md border px-3 py-2 text-sm" value={newUser.firstName} onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })} />
          <input aria-label="Last name" placeholder="Last name" className="rounded-md border px-3 py-2 text-sm" value={newUser.lastName} onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })} />
          <input required minLength={12} type="password" aria-label="Temporary password" placeholder="Temporary password (12+ chars)" className="rounded-md border px-3 py-2 text-sm" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
          <select aria-label="Role" className="rounded-md border px-3 py-2 text-sm" value={newUser.roleId} onChange={(e) => setNewUser({ ...newUser, roleId: e.target.value })}><option value="">No role</option>{roles.filter((r) => r.isActive).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
          <Button type="submit">Create user</Button>
        </form>
        <Table><TableHeader><TableRow><TableHead>User</TableHead><TableHead>Roles</TableHead><TableHead>Last login</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>{users.map((u) => (
            <TableRow key={u.id}><TableCell>{`${u.firstName ?? ''} ${u.lastName ?? ''}`.trim()}<br /><span className="text-xs text-muted-foreground">{u.email}</span></TableCell>
              <TableCell><select aria-label={`Role for ${u.email}`} className="rounded-md border px-2 py-1 text-sm" value={u.roles[0]?.role.id ?? ''} onChange={async (e) => done(await call(`/api/users/${u.id}`, 'PATCH', { roleIds: e.target.value ? [e.target.value] : [] }), 'Role updated')}><option value="">No role</option>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></TableCell>
              <TableCell className="text-sm">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}</TableCell>
              <TableCell><Badge variant="outline">{u.isActive ? 'Active' : 'Deactivated'}</Badge></TableCell>
              <TableCell className="space-x-2 whitespace-nowrap"><Button size="sm" variant="outline" onClick={async () => { const res = await call(`/api/users/${u.id}/reset-link`, 'POST'); if (res.ok) window.prompt('One-time reset link (valid 60 minutes). Copy it and give it to the user securely:', res.data.link); else setMsg({ ok: false, text: res.error }) }}>Reset link</Button><Button size="sm" variant="outline" onClick={async () => done(await call(`/api/users/${u.id}`, 'PATCH', { isActive: !u.isActive }), u.isActive ? 'User deactivated' : 'User reactivated')}>{u.isActive ? 'Deactivate' : 'Reactivate'}</Button></TableCell></TableRow>))}</TableBody></Table>
      </>)}

      {tab === 'roles' && (<>
        <form className="flex max-w-3xl flex-wrap gap-3" onSubmit={async (e) => { e.preventDefault(); if (done(await call('/api/roles', 'POST', { name: newRole.name, description: newRole.description || undefined, duplicateFromId: newRole.duplicateFromId || undefined }), 'Role created')) setNewRole({ name: '', description: '', duplicateFromId: '' }) }}>
          <input required aria-label="Role name" placeholder="New role name" className="rounded-md border px-3 py-2 text-sm" value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} />
          <input aria-label="Description" placeholder="Description" className="min-w-60 flex-1 rounded-md border px-3 py-2 text-sm" value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} />
          <select aria-label="Duplicate from" className="rounded-md border px-3 py-2 text-sm" value={newRole.duplicateFromId} onChange={(e) => setNewRole({ ...newRole, duplicateFromId: e.target.value })}><option value="">Start empty</option>{roles.map((r) => <option key={r.id} value={r.id}>Duplicate: {r.name}</option>)}</select>
          <Button type="submit">Create role</Button>
        </form>
        <Table><TableHeader><TableRow><TableHead>Role</TableHead><TableHead>Permissions</TableHead><TableHead>Users</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>{roles.map((r) => (
            <TableRow key={r.id}><TableCell>{r.name}{r.isSystem && <Badge className="ml-2" variant="outline">protected</Badge>}<br /><span className="text-xs text-muted-foreground">{r.description}</span></TableCell>
              <TableCell>{r.permissions.length}</TableCell><TableCell>{r._count.users}</TableCell>
              <TableCell><Badge variant="outline">{r.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
              <TableCell className="space-x-2 whitespace-nowrap">
                <Button size="sm" variant="outline" disabled={r.isSystem} onClick={() => startEdit(r)}>Permissions</Button>
                <Button size="sm" variant="outline" disabled={r.isSystem} onClick={async () => done(await call(`/api/roles/${r.id}`, 'PATCH', { isActive: !r.isActive }), 'Role updated')}>{r.isActive ? 'Deactivate' : 'Activate'}</Button>
                <Button size="sm" variant="destructive" disabled={r.isSystem} onClick={async () => {
                  let res = await call(`/api/roles/${r.id}`, 'DELETE')
                  if (!res.ok && res.data?.details?.code === 'ROLE_IN_USE') {
                    const others = roles.filter((o) => o.id !== r.id && o.isActive)
                    const pick = window.prompt(`${res.error}\nType the exact name of the role to reassign them to:\n${others.map((o) => o.name).join(', ')}`)
                    const target = others.find((o) => o.name === pick)
                    if (!target) { setMsg({ ok: false, text: 'Deletion cancelled: no valid reassignment role chosen.' }); return }
                    res = await call(`/api/roles/${r.id}?reassignTo=${target.id}`, 'DELETE')
                  }
                  done(res, 'Role deleted')
                }}>Delete</Button></TableCell></TableRow>))}</TableBody></Table>

        {editRole && (
          <div className="rounded-md border p-4"><h2 className="mb-3 font-medium">Permissions for “{editRole.name}”</h2>
            <div className="space-y-4">{categories.map((c) => (<fieldset key={c}><legend className="mb-1 text-sm font-medium">{c}</legend>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">{perms.filter((p) => p.category === c).map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sel.has(p.id)} onChange={(e) => setSel((s) => { const n = new Set(s); e.target.checked ? n.add(p.id) : n.delete(p.id); return n })} /><span className="font-mono text-xs">{p.identifier}</span></label>))}</div></fieldset>))}</div>
            <div className="mt-4 flex gap-2"><Button onClick={async () => { if (done(await call(`/api/roles/${editRole.id}`, 'PATCH', { permissionIds: [...sel] }), 'Permissions saved')) setEditRole(null) }}>Save permissions</Button><Button variant="outline" onClick={() => setEditRole(null)}>Cancel</Button></div></div>)}
      </>)}

      {tab === 'permissions' && (<>
        <form className="grid max-w-3xl grid-cols-2 gap-3" onSubmit={async (e) => { e.preventDefault(); if (done(await call('/api/permissions', 'POST', { ...newPerm, description: newPerm.description || undefined }), 'Permission created')) setNewPerm({ identifier: '', name: '', category: '', description: '' }) }}>
          <input required aria-label="Identifier" placeholder="identifier e.g. reports.view" className="rounded-md border px-3 py-2 font-mono text-sm" value={newPerm.identifier} onChange={(e) => setNewPerm({ ...newPerm, identifier: e.target.value })} />
          <input required aria-label="Name" placeholder="Display name" className="rounded-md border px-3 py-2 text-sm" value={newPerm.name} onChange={(e) => setNewPerm({ ...newPerm, name: e.target.value })} />
          <input required aria-label="Category" placeholder="Category" list="cats" className="rounded-md border px-3 py-2 text-sm" value={newPerm.category} onChange={(e) => setNewPerm({ ...newPerm, category: e.target.value })} /><datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          <input aria-label="Description" placeholder="Description" className="rounded-md border px-3 py-2 text-sm" value={newPerm.description} onChange={(e) => setNewPerm({ ...newPerm, description: e.target.value })} />
          <Button type="submit">Create permission</Button>
        </form>
        <Table><TableHeader><TableRow><TableHead>Permission</TableHead><TableHead>Category</TableHead><TableHead>Used by roles</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>{perms.map((p) => (
            <TableRow key={p.id}><TableCell><span className="font-mono text-xs">{p.identifier}</span>{p.isSystem && <Badge className="ml-2" variant="outline">system</Badge>}<br /><span className="text-xs text-muted-foreground">{p.name}</span></TableCell>
              <TableCell>{p.category}</TableCell><TableCell className="text-sm">{p.roles.map((r) => r.role.name).join(', ') || '—'}</TableCell>
              <TableCell><Button size="sm" variant="destructive" disabled={p.isSystem} onClick={async () => {
                let res = await call(`/api/permissions/${p.id}`, 'DELETE')
                if (!res.ok && res.data?.details?.code === 'IN_USE' && window.confirm(`${res.error}`)) res = await call(`/api/permissions/${p.id}?confirm=1`, 'DELETE')
                done(res, 'Permission deleted')
              }}>Delete</Button></TableCell></TableRow>))}</TableBody></Table>
      </>)}
    </div>
  )
}
