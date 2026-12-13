import { z } from 'zod'
import { guarded, parseJson } from '@/lib/api'
import { renderMarkdown } from '@/lib/markdown'

export const POST = guarded(['news.create', 'news.edit', 'content.edit', 'programs.edit', 'events.edit'], async (req) => {
  const { markdown } = await parseJson(req, z.object({ markdown: z.string().max(100_000) }), 512_000)
  return { html: renderMarkdown(markdown) }
})
