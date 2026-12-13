import { z } from 'zod'
import { guarded, parseJson, slugify } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { audit } from '@/lib/audit'

export const GET = guarded('news.view', async () => ({ categories: await prisma.articleCategory.findMany({ orderBy: { name: 'asc' } }) }))
export const POST = guarded('news.create', async (req, { actor }) => {
  const d = await parseJson(req, z.object({ name: z.string().trim().min(2).max(80) }))
  const category = await prisma.articleCategory.create({ data: { name: d.name, slug: slugify(d.name) } })
  await audit({ userId: actor.id, action: 'article-category.created', entityType: 'ArticleCategory', entityId: category.id, req })
  return Response.json({ category }, { status: 201 })
})
