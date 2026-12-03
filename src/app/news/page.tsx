import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Calendar, User, ArrowRight } from 'lucide-react'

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

      {/* News Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-48 bg-muted" />
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">Announcement</Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Coming Soon
                    </span>
                  </div>
                  <CardTitle className="text-lg line-clamp-2">
                    Article Title Coming Soon
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    Stay tuned for updates and announcements from AFRIVIA...
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                    <User className="h-3 w-3" />
                    <span>AFRIVIA Team</span>
                  </div>
                  <Button asChild variant="ghost" className="w-full">
                    <Link href="#">
                      Read More
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Browse by Category</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              'Announcements',
              'Program Updates',
              'Company News',
              'Industry Insights',
              'Events',
              'Press Releases',
            ].map((category, index) => (
              <Card key={index} className="text-center hover:border-primary transition-colors cursor-pointer">
                <CardContent className="pt-6">
                  <p className="font-medium">{category}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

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
