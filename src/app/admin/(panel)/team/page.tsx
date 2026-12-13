'use client'
import { ResourceManager, type FieldConfig } from '@/components/admin/resource-manager'
import { Badge } from '@/components/ui/badge'
const fields: FieldConfig[] = [
  { name: 'name', label: 'Name', type: 'text', required: true }, { name: 'position', label: 'Position', type: 'text', required: true },
  { name: 'biography', label: 'Professional biography', type: 'textarea', required: true },
  { name: 'photograph', label: 'Photograph URL', type: 'text', nullable: true, help: 'Upload in Media Library and paste its public URL.' },
  { name: 'linkedInUrl', label: 'LinkedIn / professional profile', type: 'url', nullable: true },
  { name: 'displayOrder', label: 'Display order (low = first)', type: 'number' },
  { name: 'isActive', label: 'Published on the About page', type: 'boolean' },
]
export default function TeamPage() {
  return <ResourceManager title="Team & leadership" endpoint="/api/team" listKey="members" fields={fields} intro="Only add real people with their consent. Profiles stay unpublished until you tick Published."
    columns={[{ label: 'Name', render: (r) => <strong>{r.name}</strong> }, { label: 'Position', render: (r) => r.position }, { label: 'Order', render: (r) => r.displayOrder }, { label: 'Status', render: (r) => <Badge variant="outline">{r.isActive ? 'Published' : 'Hidden'}</Badge> }]} />
}
