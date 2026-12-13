import type { Prisma } from '@prisma/client'
import { HttpError } from '@/lib/rbac'
import { SUPER_ADMIN_ROLE } from '@/lib/permissions'

/**
 * Call inside the same transaction AFTER a role/user mutation. Throws (rolling the
 * transaction back) if no active user would still hold the active Super Administrator role.
 */
export async function assertSuperAdminRemains(tx: Prisma.TransactionClient) {
  const n = await tx.userRole.count({ where: { role: { name: SUPER_ADMIN_ROLE, isActive: true }, user: { isActive: true } } })
  if (n < 1) throw new HttpError(409, 'This change would leave the system without an active Super Administrator')
}

import type { Actor } from '@/lib/rbac'

/** Non-super-admins may only assign roles whose permissions they themselves hold, and never the Super Administrator role. */
export async function assertCanAssignRoles(tx: Prisma.TransactionClient, actor: Actor, roleIds: string[]) {
  if (actor.isSuperAdmin || roleIds.length === 0) return
  const roles = await tx.role.findMany({ where: { id: { in: roleIds } }, include: { permissions: { select: { permission: { select: { identifier: true } } } } } })
  for (const r of roles) {
    if (r.name === SUPER_ADMIN_ROLE) throw new HttpError(403, 'Only a Super Administrator can assign the Super Administrator role')
    const missing = r.permissions.map((p) => p.permission.identifier).filter((id) => !actor.permissions.has(id))
    if (missing.length) throw new HttpError(403, `You cannot assign role "${r.name}": it grants permissions you do not hold (${missing.slice(0, 3).join(', ')}${missing.length > 3 ? '…' : ''})`)
  }
}

/** Non-super-admins may only grant permissions they themselves hold. */
export async function assertCanGrantPermissions(tx: Prisma.TransactionClient, actor: Actor, permissionIds: string[]) {
  if (actor.isSuperAdmin || permissionIds.length === 0) return
  const perms = await tx.permission.findMany({ where: { id: { in: permissionIds } }, select: { identifier: true } })
  const missing = perms.map((p) => p.identifier).filter((id) => !actor.permissions.has(id))
  if (missing.length) throw new HttpError(403, `You cannot grant permissions you do not hold (${missing.slice(0, 3).join(', ')})`)
}
