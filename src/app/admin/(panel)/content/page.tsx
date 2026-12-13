'use client'
import { SettingsEditor } from '@/components/admin/settings-editor'
export default function ContentPage() {
  return <SettingsEditor title="Website content" intro="Homepage and About page text. Sections with no text (such as story, vision and mission) stay hidden until you add real content."
    groups={[{ id: 'content', label: 'Homepage & About' }]} />
}
