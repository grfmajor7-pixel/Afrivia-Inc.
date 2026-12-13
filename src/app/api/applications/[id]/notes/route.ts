import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

export const POST = guarded<{ id: string }>('applications.review', async (req, { actor, params }) => {
  const { note } = await parseJson(req, z.object({ note: z.string().trim().min(1).max(2000) }))
  const app = await prisma.formSubmission.findUnique({ where: { id: params.id }, select: { id: true, programId: true, assignedTo: true } })
  if (!app || !actor.canAccessApplication(app)) throw new HttpError(404, 'Application not found')
  const created = await prisma.applicationNote.create({ data: { submissionId: app.id, authorId: actor.id, note, isInternal: true } })
  await audit({ userId: actor.id, action: 'application.note_added', entityType: 'FormSubmission', entityId: app.id, req })
  return { note: created }
})
