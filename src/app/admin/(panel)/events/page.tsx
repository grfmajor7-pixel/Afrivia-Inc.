'use client'
import { ResourceManager, type FieldConfig } from '@/components/admin/resource-manager'
import { Badge } from '@/components/ui/badge'

const fields: FieldConfig[] = [
  { name: 'title', label: 'Event title', type: 'text', required: true },
  { name: 'description', label: 'Description', type: 'textarea', required: true },
  { name: 'venue', label: 'Venue', type: 'text', nullable: true },
  { name: 'onlineMeetingLink', label: 'Online meeting link', type: 'url', nullable: true },
  { name: 'startDate', label: 'Starts', type: 'datetime', required: true },
  { name: 'endDate', label: 'Ends', type: 'datetime', required: true },
  { name: 'registrationRequired', label: 'Registration required', type: 'boolean' },
  { name: 'registrationCapacity', label: 'Capacity', type: 'number', nullable: true },
  { name: 'programId', label: 'Associated program', type: 'select', nullable: true, optionsFrom: { url: '/api/programs', key: 'programs', label: 'title' } },
  { name: 'formId', label: 'Registration form', type: 'select', nullable: true, optionsFrom: { url: '/api/forms', key: 'forms' }, help: 'Required if registration is required. Registrations use the form engine; the form must be published.' },
  { name: 'status', label: 'Status', type: 'select', required: true, options: ['Draft', 'Published', 'Cancelled', 'Completed', 'Archived'] },
]
export default function EventsPage() {
  return <ResourceManager title="Events" endpoint="/api/events" listKey="events" fields={fields} canCreate
    columns={[{ label: 'Event', render: (r) => <strong>{r.title}</strong> }, { label: 'Starts', render: (r) => new Date(r.startDate).toLocaleString() }, { label: 'Status', render: (r) => <Badge variant="outline">{r.status}</Badge> }]} />
}
