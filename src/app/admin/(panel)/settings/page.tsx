'use client'
import { SettingsEditor } from '@/components/admin/settings-editor'
export default function SettingsPage() {
  return <SettingsEditor title="Website settings" intro="Contact details, social links and the privacy notice. Programs, ventures and news are managed in their own sections."
    groups={[{ id: 'contact', label: 'Contact details' }, { id: 'social', label: 'Social media' }, { id: 'legal', label: 'Privacy notice' }]} />
}
