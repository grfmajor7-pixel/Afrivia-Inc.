import { NextResponse } from 'next/server'
import { open } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { getPrivate } from '@/lib/s3'

// Public serving of NON-private media only (site images, banners). Private assets 404.
export const GET = open<{ id: string }>(async (_req, { params }) => {
  const a = await prisma.mediaAsset.findUnique({ where: { id: params.id } })
  if (!a || a.isPrivate) throw new HttpError(404, 'Not found')
  const data = await getPrivate(a.url)
  return new NextResponse(new Uint8Array(data), { headers: { 'Content-Type': a.mimeType, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" } })
})
