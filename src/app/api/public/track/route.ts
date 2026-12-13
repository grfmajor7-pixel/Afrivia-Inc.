import { NextRequest } from 'next/server'
import { z } from 'zod'
import { open, parseJson, clientIp } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { rateLimit } from '@/lib/rate-limit'

const schema = z.object({
  type: z.enum(['page_view', 'program_view', 'apply_view', 'form_start']), path: z.string().max(300).startsWith('/'),
  programSlug: z.string().max(100).optional(), formSlug: z.string().max(100).optional(), sessionId: z.string().min(8).max(64),
  referrer: z.string().max(300).optional(), utmSource: z.string().max(100).optional(), utmMedium: z.string().max(100).optional(), utmCampaign: z.string().max(100).optional(),
})
// First-party, cookie-less analytics: random per-tab session id only, no IP stored.
export const POST = open(async (req: NextRequest) => {
  if (!rateLimit(`track:${clientIp(req)}`, 120, 60_000).ok) return new Response(null, { status: 204 })
  const d = await parseJson(req, schema, 4_000)
  await prisma.analyticsEvent.create({ data: d })
  return new Response(null, { status: 204 })
})
