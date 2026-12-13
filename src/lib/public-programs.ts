// A program is public when its status is a public one, OR it is "Scheduled" and its publication date has passed
// (so scheduled programs go live automatically without anyone clicking Publish).
export const PUBLIC_STATUSES = ['Published', 'ApplicationsOpen', 'ApplicationsClosed', 'Completed']
export const publicProgramWhere = (statuses: string[] = PUBLIC_STATUSES) => ({
  OR: [{ status: { in: statuses } }, { status: 'Scheduled', publicationDate: { lte: new Date() } }],
})
export const isPublicProgram = (p: { status: string; publicationDate: Date | null }, statuses: string[] = PUBLIC_STATUSES) =>
  statuses.includes(p.status) || (p.status === 'Scheduled' && !!p.publicationDate && p.publicationDate <= new Date())
