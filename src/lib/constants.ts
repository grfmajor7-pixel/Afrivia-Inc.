// AFRIVIA Brand Constants

export const AFRIVIA_COLORS = {
  navy: 'oklch(0.25 0.08 250)',
  green: 'oklch(0.45 0.15 145)',
  gold: 'oklch(0.75 0.12 85)',
  white: 'oklch(1 0 0)',
  neutral: 'oklch(0.5 0.02 250)',
} as const

export const AFRIVIA_NAVIGATION = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Our Ventures', href: '/ventures' },
  { label: 'Programs & Initiatives', href: '/programs' },
  { label: 'News & Insights', href: '/news' },
  { label: 'Events', href: '/events' },
  { label: 'Contact', href: '/contact' },
] as const

export const SOCIAL_LINKS = {
  whatsapp: 'https://wa.me/231775965219',
  whatsappAlt: 'https://wa.me/231777515290',
} as const

export const CONTACT_INFO = {
  whatsapp: ['+231775965219', '+231777515290'],
  email: 'info@afrivia.com',
} as const
