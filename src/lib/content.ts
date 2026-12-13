import { prisma } from '@/lib/prisma'
import fields from '@/lib/content-fields.json'

// Saved text overrides the built-in text. Falls back if the database is unreachable.
export async function loadContent(): Promise<Record<string, string>> {
  const content = Object.fromEntries(fields.map(f => [f.key, f.value]))
  try {
    for (const row of await prisma.siteSettings.findMany({ where: { category: 'content' } })) content[row.key.replace('content:', '')] = row.value
  } catch (error) {
    console.error('Content load error:', error)
  }
  return content
}
