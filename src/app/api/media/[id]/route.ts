import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { audit } from '@/lib/audit'
import { sanitizeFileName } from '@/lib/uploads'
import { mediaUsage } from '@/lib/media-usage'
import { deletePrivate } from '@/lib/s3'

export const PATCH = guarded<{ id: string }>('media.upload', async (req, { actor, params }) => {
  const d = await parseJson(req, z.object({ originalName: z.string().trim().min(1).max(120).optional(), altText: z.string().max(200).nullable().optional(), category: z.string().max(60).nullable().optional() }))
  const asset = await prisma.mediaAsset.update({ where: { id: params.id }, data: { ...d, ...(d.originalName ? { originalName: sanitizeFileName(d.originalName) } : {}) } })
  await audit({ userId: actor.id, action: 'media.updated', entityType: 'MediaAsset', entityId: asset.id, changes: d, req })
  return { media: asset }
})

// Refuses to delete assets that are still referenced, and lists where.
export const DELETE = guarded<{ id: string }>('media.delete', async (req, { actor, params }) => {
  const a = await prisma.mediaAsset.findUnique({ where: { id: params.id } })
  if (!a) throw new HttpError(404, 'Media not found')
  const usage = await mediaUsage(a.id)
  if (usage.length) throw new HttpError(409, `This file is in use and cannot be deleted: ${usage.join('; ')}`, { usage })
  await prisma.mediaAsset.delete({ where: { id: a.id } })
  await deletePrivate(a.url).catch(() => undefined)
  await audit({ userId: actor.id, action: 'media.deleted', entityType: 'MediaAsset', entityId: a.id, changes: { name: a.originalName }, req })
  return { ok: true }
})
