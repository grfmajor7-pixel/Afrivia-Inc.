import type { Metadata } from 'next'
import { getSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Privacy | AFRIVIA', alternates: { canonical: '/privacy' } }

export default async function PrivacyPage() {
  const s = await getSettings()
  return <div className="mx-auto max-w-2xl px-4 py-16"><h1 className="text-4xl font-semibold tracking-tight text-navy">Privacy notice</h1><div className="mt-8 space-y-4 whitespace-pre-line text-lg text-muted-foreground">{s['legal.privacy']}</div></div>
}
