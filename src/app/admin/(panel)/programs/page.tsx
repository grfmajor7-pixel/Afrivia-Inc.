'use client'
import { ResourceManager, type FieldConfig } from '@/components/admin/resource-manager'
import { Badge } from '@/components/ui/badge'

const STATUS = ['Draft', 'Scheduled', 'Published', 'ApplicationsOpen', 'ApplicationsClosed', 'Completed', 'Archived']
const fields: FieldConfig[] = [
  { name: 'title', label: 'Program title', type: 'text', required: true },
  { name: 'slug', label: 'URL slug', type: 'text', createOnly: true, help: 'Optional. Generated from the title; cannot change later so shared links keep working.' },
  { name: 'categoryId', label: 'Category', type: 'select', required: true, optionsFrom: { url: '/api/program-categories', key: 'categories' } },
  { name: 'programType', label: 'Program type', type: 'text', required: true, help: 'e.g. Computer Literacy Training' },
  { name: 'headline', label: 'Headline', type: 'text', nullable: true },
  { name: 'coverImage', label: 'Cover image URL', type: 'text', nullable: true, help: 'Upload in Media Library, then paste its public URL (e.g. /api/media/<id>/file).' },
  { name: 'shortDescription', label: 'Short description', type: 'textarea', required: true },
  { name: 'fullDescription', label: 'Full description', type: 'textarea', required: true },
  { name: 'objectives', label: 'Objectives (one per line)', type: 'lines' },
  { name: 'curriculum', label: 'Curriculum / activities (one per line)', type: 'lines' },
  { name: 'benefits', label: 'Benefits (one per line)', type: 'lines' },
  { name: 'targetAudience', label: 'Target audience', type: 'text', nullable: true },
  { name: 'eligibilityRequirements', label: 'Eligibility', type: 'textarea' },
  { name: 'duration', label: 'Duration', type: 'text', nullable: true },
  { name: 'location', label: 'Location', type: 'text', nullable: true },
  { name: 'deliveryMethod', label: 'Delivery method', type: 'text', nullable: true },
  { name: 'whatsappNumber', label: 'WhatsApp contact(s)', type: 'text', nullable: true },
  { name: 'contactEmail', label: 'Contact email', type: 'email', nullable: true },
  { name: 'currency', label: 'Currency (3 letters)', type: 'text', required: true },
  { name: 'tuitionFee', label: 'Tuition fee (0 = tuition-free)', type: 'number', nullable: true },
  { name: 'registrationFee', label: 'Registration fee', type: 'number', nullable: true },
  { name: 'applicationFee', label: 'Application fee', type: 'number', nullable: true },
  { name: 'paymentRequired', label: 'Collect payment with the application', type: 'boolean' },
  { name: 'requirePaymentProof', label: 'Require proof of payment', type: 'boolean' },
  { name: 'paymentInstructions', label: 'General payment instructions', type: 'textarea', nullable: true },
  { name: 'registrationOpenDate', label: 'Registration opens', type: 'date', nullable: true },
  { name: 'registrationCloseDate', label: 'Registration closes (inclusive)', type: 'date', nullable: true },
  { name: 'programCommencementDate', label: 'Program starts', type: 'date', nullable: true },
  { name: 'programCompletionDate', label: 'Program ends', type: 'date', nullable: true },
  { name: 'applicationEnabled', label: 'Applications enabled', type: 'boolean' },
  { name: 'applicationLimit', label: 'Application limit', type: 'number', nullable: true },
  { name: 'confirmationMessage', label: 'Confirmation message', type: 'textarea', nullable: true },
  { name: 'status', label: 'Status', type: 'select', required: true, options: STATUS },
  { name: 'isFeatured', label: 'Featured on homepage', type: 'boolean' },
]
export default function ProgramsPage() {
  return <ResourceManager title="Programs & Initiatives" endpoint="/api/programs" listKey="programs" fields={fields} deleteLabel="Archive / delete"
    intro="Click a program name to manage its forms, FAQs and gallery. Programs with applications are archived rather than deleted."
    columns={[
      { label: 'Program', render: (r) => <><a className="font-semibold underline" href={`/admin/programs/${r.id}`}>{r.title}</a><br /><span className="font-mono text-xs text-muted-foreground">/programs/{r.slug}</span></> },
      { label: 'Category', render: (r) => r.category?.name },
      { label: 'Status', render: (r) => <Badge variant="outline">{r.status}</Badge> },
      { label: 'Applications', render: (r) => r._count?.applications ?? 0 },
      { label: 'Closes', render: (r) => (r.registrationCloseDate ? new Date(r.registrationCloseDate).toLocaleDateString() : '—') },
    ]} />
}
