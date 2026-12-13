export const TYPES = {
  ventures: { label: 'Ventures', model: 'venture', perm: 'ventures', category: 'ventureCategory', key: 'name', fields: ['name', 'slug', 'industry', 'shortDescription', 'fullDescription'] },
  news: { label: 'News & Articles', model: 'article', perm: 'news', category: 'articleCategory', key: 'title', fields: ['title', 'slug', 'author', 'summary', 'content'] },
  events: { label: 'Events', model: 'event', perm: 'events', category: null, key: 'title', fields: ['title', 'slug', 'description', 'startDate', 'endDate', 'venue'] },
} as const
export type TypeName = keyof typeof TYPES
