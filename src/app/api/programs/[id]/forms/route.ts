import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

// Forms not yet attached to any program (candidates for "use an existing form").
export const GET = guarded<{ id: string }>('forms.view', async (_req, { actor, params }) => {
  if (!actor.canAccessProgram(params.id)) throw new HttpError(404, 'Program not found')
  return { unlinked: await prisma.form.findMany({ where: { programId: null, status: { not: 'Archived' } }, select: { id: true, name: true, slug: true, formType: true, status: true } }) }
})
// Attach / detach a form. A form belongs to at most one program, so changes here never leak into other programs.
export const PUT = guarded<{ id: string }>('forms.edit', async (req, { actor, params }) => {
  const { formId, attach } = await parseJson(req, z.object({ formId: z.string(), attach: z.boolean() }))
  if (!actor.canAccessProgram(params.id)) throw new HttpError(404, 'Program not found')
  const form = await prisma.form.findUnique({ where: { id: formId }, select: { id: true, programId: true } })
  if (!form) throw new HttpError(404, 'Form not found')
  if (attach && form.programId && form.programId !== params.id) throw new HttpError(409, 'This form already belongs to another program. Duplicate it to reuse it.')
  if (!attach && form.programId !== params.id) throw new HttpError(409, 'This form is not attached to this program')
  await prisma.form.update({ where: { id: formId }, data: { programId: attach ? params.id : null } })
  await audit({ userId: actor.id, action: attach ? 'program.form_attached' : 'program.form_detached', entityType: 'Program', entityId: params.id, changes: { formId }, req })
  return { ok: true }
})
