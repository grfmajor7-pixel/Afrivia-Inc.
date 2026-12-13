'use client'
import { ResourceManager, type FieldConfig } from '@/components/admin/resource-manager'
import { Badge } from '@/components/ui/badge'

const fields: FieldConfig[] = [
  { name: 'name', label: 'Venture name', type: 'text', required: true },
  { name: 'slug', label: 'URL slug', type: 'text', createOnly: true },
  { name: 'industry', label: 'Industry', type: 'text', required: true },
  { name: 'categoryId', label: 'Category', type: 'select', nullable: true, optionsFrom: { url: '/api/venture-categories', key: 'categories' } },
  { name: 'shortDescription', label: 'Short description', type: 'textarea', required: true },
  { name: 'fullDescription', label: 'Full description', type: 'textarea', required: true },
  { name: 'websiteUrl', label: 'Platform / website URL', type: 'url', nullable: true, help: 'The CTA on the venture page links here.' },
  { name: 'contactEmail', label: 'Contact email', type: 'email', nullable: true },
  { name: 'contactPhone', label: 'Contact phone', type: 'text', nullable: true },
  { name: 'status', label: 'Status', type: 'select', required: true, options: ['Draft', 'Active', 'InDevelopment', 'ComingSoon', 'Archived'], help: 'Only Active ventures appear as established. Do not mark proposed ventures Active.' },
  { name: 'isFeatured', label: 'Featured', type: 'boolean' },
]
export default function VenturesPage() {
  return <ResourceManager title="Ventures" endpoint="/api/ventures" listKey="ventures" fields={fields} deleteLabel="Archive"
    columns={[{ label: 'Venture', render: (r) => <strong>{r.name}</strong> }, { label: 'Industry', render: (r) => r.industry }, { label: 'Status', render: (r) => <Badge variant="outline">{r.status}</Badge> }]} />
}
