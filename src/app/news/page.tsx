import { Published } from '@/components/published'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Calendar, User, ArrowRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function NewsPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              News & Insights
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Stay updated with the latest news, announcements, and insights from AFRIVIA.
            </p>
          </div>
        </div>
      </section>

      <Published type="news" />

      {/* Newsletter CTA */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">
              Stay Updated
            </h2>
            <p className="text-lg opacity-90">
              Subscribe to our newsletter to receive the latest news and updates from AFRIVIA.
            </p>
            <p className="text-sm opacity-75">
              Newsletter subscription coming soon.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
