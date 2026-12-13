import { guarded } from '@/lib/api'
import { mediaUsage } from '@/lib/media-usage'

export const GET = guarded<{ id: string }>('media.view', async (_req, { params }) => ({ usage: await mediaUsage(params.id) }))
