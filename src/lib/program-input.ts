export const textFields = ['title', 'slug', 'programType', 'shortDescription', 'fullDescription', 'objectives', 'eligibilityRequirements', 'benefits'] as const

export const moreText = ['duration', 'location', 'deliveryMethod', 'currency'] as const
export const numbers = ['tuitionFee', 'registrationFee', 'applicationFee', 'maxDaysPerWeek', 'weeklyTrainingHours'] as const
export const dates = ['registrationOpenDate', 'registrationCloseDate', 'programCommencementDate', 'programCompletionDate'] as const

function extras(b: Record<string, unknown>) {
  const v = (k: string) => String(b[k] ?? '').trim()
  const num = (k: string) => (v(k) && Number(v(k)) >= 0 ? Number(v(k)) : null)
  const date = (k: string) => (v(k) && !isNaN(Date.parse(v(k))) ? new Date(v(k)) : null)
  return {
    duration: v('duration') || null, location: v('location') || null, deliveryMethod: v('deliveryMethod') || null,
    currency: /^[A-Z]{3}$/.test(v('currency')) ? v('currency') : 'USD',
    tuitionFee: num('tuitionFee'), registrationFee: num('registrationFee'), applicationFee: num('applicationFee'),
    maxDaysPerWeek: Math.round(num('maxDaysPerWeek') ?? 2), weeklyTrainingHours: Math.round(num('weeklyTrainingHours') ?? 4),
    registrationOpenDate: date('registrationOpenDate'), registrationCloseDate: date('registrationCloseDate'),
    programCommencementDate: date('programCommencementDate'), programCompletionDate: date('programCompletionDate'),
    applicationEnabled: v('applicationEnabled') === 'on',
  }
}

export function programInput(b: Record<string, unknown>) {
  const s = (k: string) => String(b[k] ?? '').trim()
  if ([...textFields, 'categoryId'].some(k => !s(k))) return null
  return {
    ...extras(b),
    ...(Object.fromEntries(textFields.map(k => [k, s(k)])) as Record<(typeof textFields)[number], string>),
    categoryId: s('categoryId'),
    status: ['Draft', 'Published', 'Archived'].includes(s('status')) ? s('status') : 'Draft',
  }
}
