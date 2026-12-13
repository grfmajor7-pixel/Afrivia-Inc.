import { open } from '@/lib/api'
import { getSettings } from '@/lib/settings'

// Only the public contact / social fields. Never the full settings table.
export const GET = open(async () => {
  const s = await getSettings()
  const pick = (p: string) => Object.fromEntries(Object.entries(s).filter(([k]) => k.startsWith(p)).filter(([, v]) => v))
  return { contact: pick('contact.'), social: pick('social.') }
})
