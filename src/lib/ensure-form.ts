import { prisma } from '@/lib/prisma'

// Applications need a form record, so give each program one.
export async function ensureForm(program: { id: string; title: string; slug: string }, userId: string) {
  if (await prisma.form.count({ where: { programId: program.id } })) return
  await prisma.form.create({ data: { name: `${program.title} application`, slug: `${program.slug}-${program.id}`, formType: 'Application', programId: program.id, confirmationMessage: 'Your application has been received.', status: 'Published', createdBy: userId } })
}
