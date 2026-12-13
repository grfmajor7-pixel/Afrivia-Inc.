import { Published } from '@/components/published'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Building2, ExternalLink } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function VenturesPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Our Ventures
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover the diverse ventures AFRIVIA is building to create meaningful impact across different industries.
            </p>
          </div>
        </div>
      </section>

      {/* Ventures Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Afrivia Healthcare */}
            <Card className="border-2 hover:border-primary transition-colors">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div className="flex items-center justify-between mb-2">
                  <Badge>Healthcare Technology</Badge>
                  <Badge variant="outline">Active</Badge>
                </div>
                <CardTitle>Afrivia Healthcare</CardTitle>
                <CardDescription>
                  Digital Healthcare Platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  A digital healthcare platform designed to support healthcare facilities, healthcare professionals and patients through integrated health information management and healthcare service access.
                </p>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button asChild className="flex-1">
                  <Link href="/ventures/afrivia-healthcare">
                    Learn More
                  </Link>
                </Button>
                <Button asChild variant="outline" size="icon">
                  <Link href="https://healthcare.afrivia.com" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>

            {/* Placeholder for future ventures */}
            <Card className="border-2 border-dashed flex items-center justify-center min-h-[300px]">
              <CardContent className="text-center space-y-2">
                <Building2 className="h-12 w-12 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground font-medium">More ventures coming soon</p>
                <p className="text-sm text-muted-foreground">
                  We're developing new initiatives across various industries
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-dashed flex items-center justify-center min-h-[300px]">
              <CardContent className="text-center space-y-2">
                <Building2 className="h-12 w-12 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground font-medium">More ventures coming soon</p>
                <p className="text-sm text-muted-foreground">
                  We're developing new initiatives across various industries
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Published type="ventures" />
      {/* About Our Ventures */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">About Our Ventures</h2>
            <p className="text-lg text-muted-foreground">
              AFRIVIA is not exclusively a healthcare company, educational institution or technology company. We are the overarching corporate brand under which different ventures, initiatives, programs and services can be developed.
            </p>
            <p className="text-lg text-muted-foreground">
              Our ventures span multiple industries, each with its own focus and mission, all aligned with our core values of innovation, opportunity, excellence, and impact.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
