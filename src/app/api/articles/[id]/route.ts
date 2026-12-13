import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'

const schema = z.object({
  title: z.string().trim().min(3).max(200), categoryId: z.string(), author: z.string().trim().min(2).max(100), summary: z.string().trim().min(10).max(500),
  content: z.string().min(10).max(100_000), featuredImage: z.string().max(500).nullable(), tags: z.array(z.string().trim().max(40)).max(20),
  seoTitle: z.string().max(70).nullable(), seoDescription: z.string().max(170).nullable(), status: z.enum(['Draft', 'Published', 'Archived']), isFeatured: z.boolean(),
}).partial()

export const PATCH = guarded<{ id: string }>('news.edit', async (req, { actor, params }) => {
  const { tags, ...d } = await parseJson(req, schema, 512_000)
  if (d.status === 'Published' && !actor.can('news.publish')) throw new HttpError(403, 'Missing permission: news.publish')
  const prev = await prisma.article.findUnique({ where: { id: params.id }, select: { publishedAt: true } })
  const article = await prisma.article.update({ where: { id: params.id }, data: { ...d, ...(tags ? { tags: JSON.stringify(tags) } : {}), ...(d.status === 'Published' && !prev?.publishedAt ? { publishedAt: new Date() } : {}) } })
  await audit({ userId: actor.id, action: 'article.updated', entityType: 'Article', entityId: article.id, changes: { fields: Object.keys(d), status: d.status }, req })
  return { article }
})
export const DELETE = guarded<{ id: string }>('news.delete', async (req, { actor, params }) => {
  await prisma.article.delete({ where: { id: params.id } })
  await audit({ userId: actor.id, action: 'article.deleted', entityType: 'Article', entityId: params.id, req })
  return { ok: true }
})
