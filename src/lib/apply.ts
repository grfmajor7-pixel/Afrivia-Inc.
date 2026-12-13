import { prisma } from '@/lib/prisma'
import { isPublicProgram } from '@/lib/public-programs'
import type { FieldDef, FieldType, Condition } from '@/lib/forms/engine'

const safeJson = <T,>(s: string | null | undefined, fallback: T): T => {
  try { return s ? (JSON.parse(s) as T) : fallback } catch { return fallback }
}

export function toFieldDef(f: {
  id: string; fieldType: string; systemKey: string | null; label: string; description: string | null;
  placeholder: string | null; isRequired: boolean; characterLimit: number | null; options: string | null;
  conditionalLogic: string | null; validationRule: string | null
}): FieldDef {
  return {
    id: f.id,
    type: f.fieldType as FieldType,
    systemKey: f.systemKey,
    label: f.label,
    description: f.description,
    placeholder: f.placeholder,
    required: f.isRequired,
    characterLimit: f.characterLimit,
    options: safeJson<string[]>(f.options, []),
    condition: safeJson<Condition | null>(f.conditionalLogic, null),
    pattern: f.validationRule,
  }
}

/** A close date stored at 00:00 UTC means "through the end of that day". */
export function endOfDayIfMidnight(d: Date) {
  return d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0 ? new Date(d.getTime() + 86_400_000 - 1) : d
}

export async function loadApplyContext(slug: string) {
  const form = await prisma.form.findUnique({
    where: { slug },
    include: {
      sections: { orderBy: { displayOrder: 'asc' }, include: { fields: { orderBy: { displayOrder: 'asc' } } } },
      program: {
        include: {
          paymentMethods: { where: { isActive: true, paymentMethod: { isActive: true } }, orderBy: { displayOrder: 'asc' }, include: { paymentMethod: true } },
          availabilityOptions: { where: { isActive: true }, orderBy: { displayOrder: 'asc' } },
        },
      },
    },
  })
  if (!form) return null

  const now = new Date()
  const program = form.program
  let closedReason: string | null = null

  if (form.status !== 'Published') closedReason = 'This application form is not currently available.'
  else if (form.openDate && now < form.openDate) closedReason = 'Applications have not opened yet.'
  else if (form.closeDate && now > endOfDayIfMidnight(form.closeDate)) closedReason = 'Applications for this program are now closed.'
  else if (program) {
    if (!program.applicationEnabled || !isPublicProgram(program, ['Published', 'ApplicationsOpen'])) closedReason = 'Applications for this program are not currently open.'
    else if (program.registrationOpenDate && now < program.registrationOpenDate) closedReason = 'Registration has not opened yet.'
    else if (program.registrationCloseDate && now > endOfDayIfMidnight(program.registrationCloseDate)) closedReason = 'Registration for this program is now closed.'
  }

  if (!closedReason) {
    const [formCount, programCount] = await Promise.all([
      form.submissionLimit ? prisma.formSubmission.count({ where: { formId: form.id, status: { not: 'Withdrawn' } } }) : 0,
      program?.applicationLimit ? prisma.formSubmission.count({ where: { programId: program.id, status: { not: 'Withdrawn' } } }) : 0,
    ])
    if (form.submissionLimit && formCount >= form.submissionLimit) closedReason = 'This form has reached its submission limit.'
    if (program?.applicationLimit && programCount >= program.applicationLimit) closedReason = 'This program has reached its application limit.'
  }

  const fields = form.sections.flatMap((s) => s.fields.map(toFieldDef))
  return { form, program, fields, closedReason }
}

/** Total payable at registration. Tuition is included when > 0 because `paymentRequired` means "collect at registration". */
export function amountDue(p: { registrationFee: number | null; applicationFee: number | null; tuitionFee: number | null }) {
  return (p.registrationFee ?? 0) + (p.applicationFee ?? 0) + (p.tuitionFee ?? 0)
}
