import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'

export default async function AuditPage() {
  if (await deny()) return <p className="p-6">You do not have permission to view the audit log.</p>
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 200 })
  const users = await prisma.user.findMany({ where: { id: { in: logs.flatMap(l => l.userId ?? []) } }, select: { id: true, email: true } })
  return (
    <div className="space-y-2 p-6">
      <h1 className="text-3xl font-bold">Audit log</h1>
      <p className="text-muted-foreground">Latest 200 entries, times in UTC.</p>
      {logs.length === 0 && <p>Nothing recorded yet.</p>}
      {logs.map(l => (
        <p key={l.id} className="break-all border-b py-2 text-sm">
          {l.createdAt.toISOString().slice(0, 16).replace('T', ' ')} · {users.find(u => u.id === l.userId)?.email ?? 'System'} · {l.action} {l.entityType} · {l.changes}
        </p>
      ))}
    </div>
  )
}
