import { prisma } from '@/lib/prisma'
import { SETTINGS } from '@/lib/site-settings'

/** All settings merged over registry defaults. Safe to call from server components. */
export async function getSettings(): Promise<Record<string, string>> {
  const out: Record<string, string> = Object.fromEntries(SETTINGS.map((s) => [s.key, s.default]))
  try {
    const rows = await prisma.siteSettings.findMany()
    for (const r of rows) if (r.key in out) out[r.key] = r.value
  } catch (e) { console.error('settings load failed, using defaults', e) }
  return out
}
export const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)
