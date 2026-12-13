'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function getSession() {
  try {
    let id = sessionStorage.getItem('afr_sid'); if (!id) { id = crypto.randomUUID(); sessionStorage.setItem('afr_sid', id) }
    const q = new URLSearchParams(location.search)
    if (q.get('utm_source') || q.get('utm_campaign') || q.get('utm_medium')) sessionStorage.setItem('afr_utm', JSON.stringify({ utmSource: q.get('utm_source') ?? undefined, utmMedium: q.get('utm_medium') ?? undefined, utmCampaign: q.get('utm_campaign') ?? undefined }))
    const utm = JSON.parse(sessionStorage.getItem('afr_utm') || '{}') as { utmSource?: string; utmMedium?: string; utmCampaign?: string }
    return { id, utm }
  } catch { return null }
}

export function track(type: 'page_view' | 'program_view' | 'apply_view' | 'form_start', extra: { programSlug?: string; formSlug?: string } = {}) {
  if (typeof navigator !== 'undefined' && (navigator.doNotTrack === '1' || (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl)) return
  const s = getSession(); if (!s) return
  const body = JSON.stringify({ type, path: location.pathname, sessionId: s.id, referrer: document.referrer ? new URL(document.referrer).origin : undefined, ...s.utm, ...extra })
  try { navigator.sendBeacon('/api/public/track', new Blob([body], { type: 'application/json' })) } catch { /* analytics must never break the page */ }
}

export function Tracker() {
  const path = usePathname()
  useEffect(() => {
    if (path.startsWith('/admin')) return
    const prog = path.match(/^\/programs\/([^/]+)/)?.[1]; const apply = path.match(/^\/apply\/([^/]+)/)?.[1]
    track('page_view')
    if (prog) track('program_view', { programSlug: prog })
    if (apply) track('apply_view', { formSlug: apply })
  }, [path])
  return null
}
