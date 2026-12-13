import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { SUPER_ADMIN_ROLE } from '@/lib/permissions'

import { HttpError } from '@/lib/http-error'
export { HttpError }

export type Actor = {
  id: string
  email: string
  name: string
  roles: string[]
  permissions: Set<string>
  isSuperAdmin: boolean
  allPrograms: boolean
  assignedProgramIds: string[]
  can: (perm: string) => boolean
  canAccessProgram: (programId: string | null | undefined) => boolean
  /** Prisma `where` fragment restricting a query to programs the actor may see. */
  programWhere: () => { id?: { in: string[] } } | Record<string, never>
  canSeeAllApplications: boolean
  canAccessApplication: (a: { programId: string | null; assignedTo: string | null }) => boolean
  /** Prisma `where` for FormSubmission: program scope AND (all-applications scope OR assigned to me). */
  applicationWhere: () => Record<string, unknown>
}

/**
 * Loads the actor from the database on every request (not from the JWT), so that
 * deactivating a user or editing a role takes effect immediately.
 */
export async function getActor(): Promise<Actor | null> {
  const session = await auth()
  const userId = session?.user?.id
  if (!userId) return null

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
      assignedPrograms: { select: { programId: true } },
    },
  })
  if (!user || !user.isActive) return null
  // Sessions issued before the last password change are no longer valid.
  const iat = (session as unknown as { iat?: number }).iat
  if (user.passwordChangedAt && iat && iat * 1000 < user.passwordChangedAt.getTime() - 1000) return null

  const activeRoles = user.roles.map((ur) => ur.role).filter((r) => r.isActive)
  const permissions = new Set(activeRoles.flatMap((r) => r.permissions.map((rp) => rp.permission.identifier)))
  const isSuperAdmin = activeRoles.some((r) => r.name === SUPER_ADMIN_ROLE)
  const allPrograms = isSuperAdmin || permissions.has('scope.all_programs')
  const assignedProgramIds = user.assignedPrograms.map((a) => a.programId)
  const seeAll = isSuperAdmin || permissions.has('scope.all_applications')

  return {
    id: user.id,
    email: user.email,
    name: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email,
    roles: activeRoles.map((r) => r.name),
    permissions,
    isSuperAdmin,
    allPrograms,
    assignedProgramIds,
    can: (perm) => isSuperAdmin || permissions.has(perm),
    canAccessProgram: (programId) => allPrograms || (!!programId && assignedProgramIds.includes(programId)),
    programWhere: () => (allPrograms ? {} : { id: { in: assignedProgramIds } }),
    canSeeAllApplications: seeAll,
    canAccessApplication: (a) => (allPrograms || (!!a.programId && assignedProgramIds.includes(a.programId))) && (seeAll || a.assignedTo === user.id),
    applicationWhere: () => ({ ...(allPrograms ? {} : { programId: { in: assignedProgramIds } }), ...(seeAll ? {} : { assignedTo: user.id }) }),
  }
}

/** Throws 401 if unauthenticated, 403 if the actor lacks *every* listed permission. */
export async function requirePermission(...perms: string[]): Promise<Actor> {
  const actor = await getActor()
  if (!actor) throw new HttpError(401, 'Authentication required')
  if (perms.length && !perms.some((p) => actor.can(p))) {
    throw new HttpError(403, 'You do not have permission to perform this action')
  }
  return actor
}
