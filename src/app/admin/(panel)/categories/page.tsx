'use client'
import { ResourceManager, type FieldConfig } from '@/components/admin/resource-manager'
const fields: FieldConfig[] = [
  { name: 'name', label: 'Category name', type: 'text', required: true }, { name: 'description', label: 'Description', type: 'text' },
  { name: 'displayOrder', label: 'Order (low = first)', type: 'number', help: 'Change the numbers to reorder categories.' },
]
export default function CategoriesPage() {
  return <ResourceManager title="Program categories" endpoint="/api/program-categories" listKey="categories" fields={fields} intro="A category in use by programs cannot be deleted; move those programs first."
    columns={[{ label: 'Order', render: (r) => r.displayOrder }, { label: 'Category', render: (r) => <strong>{r.name}</strong> }, { label: 'Slug', render: (r) => <span className="font-mono text-xs">{r.slug}</span> }]} />
}
