// Registry of CMS-editable site content and settings. Defaults mirror the brief so the site
// renders correctly before anyone edits anything; edits are stored in SiteSettings.
export type SettingDef = { key: string; label: string; group: 'content' | 'contact' | 'social' | 'legal'; type: 'text' | 'textarea' | 'lines'; default: string; help?: string }

export const SETTINGS: SettingDef[] = [
  { key: 'home.hero.headline', label: 'Home: hero headline', group: 'content', type: 'text', default: 'Building Beyond Boundaries. Creating Opportunities.' },
  { key: 'home.hero.text', label: 'Home: hero supporting text', group: 'content', type: 'textarea', default: 'AFRIVIA is a forward-looking enterprise developing ventures, initiatives and solutions that create meaningful opportunities, advance innovation and contribute to a more connected and progressive society.' },
  { key: 'home.intro.headline', label: 'Home: introduction headline', group: 'content', type: 'text', default: 'A Vision That Goes Beyond One Industry.' },
  { key: 'home.intro.text', label: 'Home: introduction text', group: 'content', type: 'textarea', default: 'AFRIVIA is being developed as a diversified enterprise with interests in different sectors. We believe in building solutions, creating opportunities and developing initiatives that address real-world needs.' },
  { key: 'home.why.items', label: 'Home: “Why AFRIVIA” (one “Title: sentence” per line)', group: 'content', type: 'lines', default: 'Innovation: We look for practical ways to solve real problems with technology and new thinking.\nOpportunity: We create pathways for people to learn, participate and grow.\nExcellence: We hold our programs and ventures to a high standard of quality.\nImpact: We measure our work by the difference it makes to the people it serves.\nContinuous Development: We keep learning and improving as the organization grows.' },
  { key: 'home.cta.headline', label: 'Home: final call-to-action headline', group: 'content', type: 'text', default: 'Discover What We Are Building.' },
  { key: 'home.cta.text', label: 'Home: final call-to-action text', group: 'content', type: 'textarea', default: 'Explore our ventures, discover opportunities and become part of the AFRIVIA journey.' },
  { key: 'about.who', label: 'About: Who we are', group: 'content', type: 'textarea', default: 'AFRIVIA INC. is the overarching corporate brand under which ventures, initiatives, programs and services are developed.' },
  { key: 'about.story', label: 'About: Our story', group: 'content', type: 'textarea', default: '' , help: 'Add your real organizational story. Left empty, this section is hidden rather than filled with invented history.' },
  { key: 'about.meaning', label: 'About: The meaning behind AFRIVIA', group: 'content', type: 'textarea', default: 'AFRIVIA combines AFRI from Africa and VIA from Monrovia. The name represents a vision born from African roots and a Liberian origin, with ambitions that extend beyond geographical boundaries.' },
  { key: 'about.vision', label: 'About: Vision', group: 'content', type: 'textarea', default: '' , help: 'Enter the approved vision statement. Hidden while empty.' },
  { key: 'about.mission', label: 'About: Mission', group: 'content', type: 'textarea', default: '', help: 'Enter the approved mission statement. Hidden while empty.' },
  { key: 'about.values', label: 'About: Core values (one per line)', group: 'content', type: 'lines', default: 'Innovation\nOpportunity\nExcellence\nImpact\nContinuous Development' },
  { key: 'about.approach', label: 'About: Our approach', group: 'content', type: 'textarea', default: 'We build solutions, create opportunities and develop initiatives that address real-world needs, and we introduce each new venture or program deliberately.' },
  { key: 'contact.whatsapp', label: 'WhatsApp numbers (one per line, with country code)', group: 'contact', type: 'lines', default: '+231775965219\n+231777515290' },
  { key: 'contact.email.general', label: 'Email: general enquiries', group: 'contact', type: 'text', default: '' },
  { key: 'contact.email.programs', label: 'Email: program enquiries', group: 'contact', type: 'text', default: '' },
  { key: 'contact.email.partnerships', label: 'Email: partnerships', group: 'contact', type: 'text', default: '' },
  { key: 'contact.email.media', label: 'Email: media', group: 'contact', type: 'text', default: '' },
  { key: 'contact.email.support', label: 'Email: technical support', group: 'contact', type: 'text', default: '' },
  { key: 'contact.address', label: 'Office address (optional)', group: 'contact', type: 'textarea', default: '' },
  { key: 'social.linkedin', label: 'LinkedIn URL', group: 'social', type: 'text', default: '' },
  { key: 'social.facebook', label: 'Facebook URL', group: 'social', type: 'text', default: '' },
  { key: 'social.x', label: 'X (Twitter) URL', group: 'social', type: 'text', default: '' },
  { key: 'social.instagram', label: 'Instagram URL', group: 'social', type: 'text', default: '' },
  { key: 'social.youtube', label: 'YouTube URL', group: 'social', type: 'text', default: '' },
  { key: 'legal.privacy', label: 'Privacy notice (shown at /privacy)', group: 'legal', type: 'textarea', default: 'AFRIVIA INC. collects the personal information you submit in applications, registrations and enquiries (such as your name, contact details, answers, payment proof and uploaded documents) only to process your request, communicate with you, verify payments and run our programs. Access is limited to authorised staff. We do not sell your information. To ask about or correct your data, contact us using the details on the Contact page.\n\nThis is a template. Have it reviewed against the data-protection requirements that apply to your organization before relying on it.' },
]
const byKey = new Map(SETTINGS.map((s) => [s.key, s]))
export const isSettingKey = (k: string) => byKey.has(k)
export const settingDef = (k: string) => byKey.get(k)
