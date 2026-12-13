'use client'
import { ResourceManager, type FieldConfig } from '@/components/admin/resource-manager'
import { Badge } from '@/components/ui/badge'

const fields: FieldConfig[] = [
  { name: 'title', label: 'Title', type: 'text', required: true },
  { name: 'categoryId', label: 'Category', type: 'select', required: true, options: [] },
  { name: 'author', label: 'Author', type: 'text', required: true },
  { name: 'summary', label: 'Summary', type: 'textarea', required: true },
  { name: 'content', label: 'Content', type: 'markdown', required: true },
  { name: 'featuredImage', label: 'Featured image URL', type: 'text', nullable: true, help: 'Public media URL, e.g. /api/media/<id>/file' },
  { name: 'seoTitle', label: 'SEO title', type: 'text', nullable: true },
  { name: 'seoDescription', label: 'SEO description', type: 'text', nullable: true },
  { name: 'tags', label: 'Tags (one per line)', type: 'lines' },
  { name: 'status', label: 'Status', type: 'select', required: true, options: ['Draft', 'Published', 'Archived'] },
]
export default function NewsPage() {
  return <ResourceManager title="News & Articles" endpoint="/api/articles" listKey="articles" fields={fields.map((f) => f.name === 'categoryId' ? { ...f, options: undefined, optionsFrom: { url: '/api/article-categories', key: 'categories' } } : f)}
    intro="Articles need a category. Create categories first if none appear in the list."
    columns={[{ label: 'Title', render: (r) => <strong>{r.title}</strong> }, { label: 'Category', render: (r) => r.category?.name }, { label: 'Status', render: (r) => <Badge variant="outline">{r.status}</Badge> }]} />
}
