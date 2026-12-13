import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

const schema = z.object({
  title: z.string().trim().min(3).max(200), description: z.string().trim().min(10).max(20000), venue: z.string().max(200).nullable(), onlineMeetingLink: z.string().url().nullable(),
  startDate: z.string().transform((s) => new Date(s)), endDate: z.string().transform((s) => new Date(s)), registrationRequired: z.boolean(), registrationCapacity: z.number().int().min(1).nullable(),
  status: z.enum(['Draft', 'Published', 'Cancelled', 'Completed', 'Archived']), isFeatured: z.boolean(), formId: z.string().nullable(), programId: z.string().nullable(),
}).partial()

export const PATCH = guarded<{ id: string }>('events.edit', async (req, { actor, params }) => {
  const d = await parseJson(req, schema)
  if (d.status === 'Published' && !actor.can('events.publish')) throw new HttpError(403, 'Missing permission: events.publish')
  if (d.startDate && d.endDate && d.endDate < d.startDate) throw new HttpError(422, 'End must be on/after start')
  const event = await prisma.event.update({ where: { id: params.id }, data: d })
  await audit({ userId: actor.id, action: 'event.updated', entityType: 'Event', entityId: event.id, changes: { fields: Object.keys(d) }, req })
  return { event }
})
export const DELETE = guarded<{ id: string }>('events.delete', async (req, { actor, params }) => {
  await prisma.event.delete({ where: { id: params.id } })
  await audit({ userId: actor.id, action: 'event.deleted', entityType: 'Event', entityId: params.id, req })
  return { ok: true }
})
