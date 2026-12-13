import { ApplyForm } from '@/components/forms/apply-form'

// Iframe-embeddable version: <iframe src="https://YOUR-SITE/embed/<form-slug>" ...>. Framing is allowed for /embed only (see middleware).
export default async function EmbedPage({ params }: { params: Promise<{ slug: string }> }) {
  return <main className="bg-white"><ApplyForm slug={(await params).slug} /></main>
}
