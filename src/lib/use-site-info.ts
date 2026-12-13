'use client'
import { useEffect, useState } from 'react'
import { CONTACT_INFO } from '@/lib/constants'

export function useSiteInfo() {
  const [s, setS] = useState<Record<string, string>>({})
  useEffect(() => {
    fetch('/api/public/settings').then(r => (r.ok ? r.json() : null)).then(d => d && setS(d.settings)).catch(() => {})
  }, [])
  const set = s.whatsappNumber?.split(',').map(n => n.trim()).filter(Boolean)
  return {
    name: s.siteName || 'AFRIVIA',
    tagline: s.siteTagline || 'Building Beyond Boundaries. Creating Opportunities.',
    email: s.contactEmail || CONTACT_INFO.email,
    location: s.location || 'Monrovia, Liberia',
    whatsapp: set?.length ? set : [...CONTACT_INFO.whatsapp],
  }
}
