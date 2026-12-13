import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

export const GET = guarded<{ id: string }>('applications.assign', async () => ({
  // Staff who could review: active users holding applications.review via any active role.
  reviewers: (await prisma.user.findMany({
    where: { isActive: true, roles: { some: { role: { isActive: true, OR: [{ name: 'Super Administrator' }, { permissions: { some: { permission: { identifier: 'applications.review' } } } }] } } } },
    select: { id: true, firstName: true, lastName: true, email: true },
  })),
}))

export const PATCH = guarded<{ id: string }>('applications.assign', async (req, { actor, params }) => {
  const { userId } = await parseJson(req, z.object({ userId: z.string().nullable() }))
  const app = await prisma.formSubmission.findUnique({ where: { id: params.id }, select: { id: true, programId: true, assignedTo: true, referenceNumber: true } })
  if (!app || !actor.canAccessApplication(app)) throw new HttpError(404, 'Application not found')
  if (userId) {
    const u = await prisma.user.findFirst({ where: { id: userId, isActive: true }, select: { id: true } })
    if (!u) throw new HttpError(422, 'Reviewer not found or inactive')
  }
  await prisma.$transaction(async (tx) => {
    await tx.formSubmission.update({ where: { id: app.id }, data: { assignedTo: userId } })
    if (userId) await tx.notification.create({ data: { userId, type: 'assignment', title: 'Application assigned to you', message: `Application ${app.referenceNumber} was assigned to you for review.`, link: `/admin/applications/${app.id}` } })
    await audit({ userId: actor.id, action: 'application.assigned', entityType: 'FormSubmission', entityId: app.id, changes: { from: app.assignedTo, to: userId }, req }, tx)
  })
  return { ok: true }
})
