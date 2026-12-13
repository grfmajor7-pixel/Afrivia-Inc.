'use client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

const box = 'rounded-md border bg-background p-2'

export default function UsersPage() {
  const [data, setData] = useState<{ users: any[]; roles: any[]; permissions: any[] }>()
  const [editing, setEditing] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState(0)
  const [status, setStatus] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(0)

  useEffect(() => {
    const get = (u: string) => fetch(u).then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d })
    Promise.all([get('/api/users'), get('/api/roles'), get('/api/permissions')])
      .then(([u, r, p]) => setData({ users: u.users, roles: r.roles, permissions: p.permissions }))
      .catch(e => setMessage(e.message))
  }, [version])

  async function send(url: string, method: string, body?: object) {
    const res = await fetch(url, { method, body: body && JSON.stringify(body) })
    setMessage(res.ok ? 'Saved' : (await res.json()).error)
    if (res.ok) { setEditing(null); setVersion(v => v + 1) }
  }

  if (!data) return <p className="p-6" role="status">{message || 'Loading…'}</p>

  function saveUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const roleIds = f.getAll('roleIds') as string[]
    const before: string[] = editing.roles?.map((r: any) => r.roleId) ?? []
    const changed = [...roleIds].sort().join() !== [...before].sort().join()
    send(editing.id ? '/api/users/' + editing.id : '/api/users', editing.id ? 'PATCH' : 'POST', {
      email: f.get('email'), firstName: f.get('firstName'), lastName: f.get('lastName'),
      password: f.get('password') || undefined, roleIds: changed ? roleIds : undefined,
    })
  }

  const matches = data.users.filter(u => `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
    && (!status || String(u.isActive) === status) && (!role || u.roles.some((r: any) => r.roleId === role)))
  const last = Math.max(0, Math.ceil(matches.length / 20) - 1)
  const current = Math.min(page, last)
  const shown = matches.slice(current * 20, current * 20 + 20)

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-3xl font-bold">Users & Roles</h1>
      {message && <p role="status">{message}</p>}
      <div className="flex gap-2">
        <input className={box} placeholder="Search users" value={search} onChange={e => setSearch(e.target.value)} />
        <select aria-label="Status" className={box} value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option></select>
        <select aria-label="Role" className={box} value={role} onChange={e => setRole(e.target.value)}><option value="">All roles</option>{data.roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        <Button onClick={() => setEditing({})}>Add user</Button>
      </div>
      {editing && (
        <form key={editing.id ?? 'new'} onSubmit={saveUser} className="grid max-w-xl gap-2 rounded-lg border p-4">
          {['firstName', 'lastName', 'email'].map(n => <input key={n} name={n} type={n === 'email' ? 'email' : 'text'} placeholder={n} defaultValue={editing[n] ?? ''} required={n === 'email'} className={box} />)}
          <input name="password" type="password" minLength={8} required={!editing.id} placeholder={editing.id ? 'New password (optional)' : 'Password'} autoComplete="new-password" className={box} />
          {data.roles.map(r => <label key={r.id}><input type="checkbox" name="roleIds" value={r.id} defaultChecked={editing.roles?.some((x: any) => x.roleId === r.id)} /> {r.name}</label>)}
          <div className="flex gap-2"><Button type="submit">Save</Button><Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button></div>
        </form>
      )}
      {shown.map(u => (
        <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 border-b py-2">
          <span>{u.firstName} {u.lastName} · {u.email} · {u.roles.map((r: any) => r.role.name).join(', ') || 'No role'} · {u.isActive ? 'Active' : 'Inactive'}</span>
          <span className="flex gap-2">
            <Button variant="outline" onClick={() => setEditing(u)}>Edit</Button>
            <Button variant="outline" onClick={() => send('/api/users/' + u.id, 'PATCH', { email: u.email, isActive: !u.isActive })}>{u.isActive ? 'Deactivate' : 'Activate'}</Button>
            <Button variant="outline" onClick={() => window.confirm('Permanently delete this user?') && send('/api/users/' + u.id, 'DELETE')}>Delete</Button>
          </span>
        </div>
      ))}
      <div className="flex items-center gap-2"><Button variant="outline" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</Button><span>Page {current + 1} of {last + 1}</span><Button variant="outline" disabled={current === last} onClick={() => setPage(current + 1)}>Next</Button></div>
      <h2 className="text-xl font-bold">Role permissions</h2>
      {data.roles.map(r => (
        <form key={r.id + version} className="rounded-lg border p-4" onSubmit={e => { e.preventDefault(); send('/api/roles/' + r.id, 'PUT', { permissionIds: new FormData(e.currentTarget).getAll('p') }) }}>
          <h3 className="font-semibold">{r.name}</h3>
          <div className="my-2 flex flex-wrap gap-3">
            {data.permissions.map(p => <label key={p.id}><input type="checkbox" name="p" value={p.id} defaultChecked={r.permissions?.some((x: any) => x.permissionId === p.id)} /> {p.identifier}</label>)}
          </div>
          <Button type="submit">Save permissions</Button>
        </form>
      ))}
    </div>
  )
}
