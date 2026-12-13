import { prisma } from '@/lib/prisma'

/** Where a media asset is referenced. Public assets are referenced by their /api/media/<id>/file URL. */
export async function mediaUsage(id: string) {
  const needle = `/api/media/${id}/file`
  const has = { contains: needle }
  const [programs, gallery, ventures, articles, events, team] = await Promise.all([
    prisma.program.findMany({ where: { coverImage: has }, select: { title: true } }),
    prisma.programMedia.findMany({ where: { url: has }, select: { program: { select: { title: true } } } }),
    prisma.venture.findMany({ where: { OR: [{ logo: has }, { coverImage: has }] }, select: { name: true } }),
    prisma.article.findMany({ where: { OR: [{ featuredImage: has }, { content: has }] }, select: { title: true } }),
    prisma.event.findMany({ where: { coverImage: has }, select: { title: true } }),
    prisma.teamMember.findMany({ where: { photograph: has }, select: { name: true } }),
  ])
  return [
    ...programs.map((p) => `Program cover: ${p.title}`), ...gallery.map((g) => `Program gallery: ${g.program.title}`), ...ventures.map((v) => `Venture: ${v.name}`),
    ...articles.map((a) => `Article: ${a.title}`), ...events.map((e) => `Event: ${e.title}`), ...team.map((t) => `Team: ${t.name}`),
  ]
}
