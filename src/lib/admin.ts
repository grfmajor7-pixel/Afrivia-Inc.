import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function actor() {
  const id = (await auth())!.user.id
  const me = await prisma.user.findUnique({ where: { id }, include: { roles: { include: { role: true } } } })
  return { id, isSuper: !!me?.roles.some(r => r.role.isActive && r.role.name === 'Super Administrator') }
}

export const audit = (userId: string, action: string, entityType: string, entityId: string, changes: object) =>
  prisma.auditLog.create({ data: { userId, action, entityType, entityId, changes: JSON.stringify(changes) } })
