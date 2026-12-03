import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { ArrowLeft, Building2, ExternalLink, CheckCircle2 } from 'lucide-react'

export default function AfriviaHealthcarePage() {
  return (
    <div className="flex flex-col">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-6">
        <Button asChild variant="ghost">
          <Link href="/ventures">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Ventures
          </Link>
        </Button>
      </div>

      {/* Hero Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 rounded-xl bg-primary/10 flex items-center justify-center">
                <Building2 className="h-10 w-10 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge>Healthcare Technology</Badge>
                  <Badge variant="outline">Active</Badge>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                  Afrivia Healthcare
                </h1>
              </div>
            </div>
            <p className="text-xl text-muted-foreground">
              A digital healthcare platform designed to support healthcare facilities, healthcare professionals and patients through integrated health information management and healthcare service access.
            </p>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
            <p className="text-lg text-muted-foreground">
              Afrivia Healthcare is a healthcare technology venture focused on improving healthcare access, service delivery and health information management through digital innovation. Our platform connects healthcare facilities, professionals, and patients in a seamless ecosystem.
            </p>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight mb-8">Key Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                'Electronic Health Records (EHR)',
                'Healthcare Service Access',
                'Patient Management',
                'Health Information Management',
                'Telemedicine Integration',
                'Healthcare Analytics',
              ].map((feature, index) => (
                <Card key={index}>
                  <CardContent className="pt-6 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Our Mission</h2>
            <p className="text-lg text-muted-foreground">
              To transform healthcare delivery in Africa through innovative digital solutions that improve access, enhance quality, and empower healthcare providers and patients alike.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">
              Explore Afrivia Healthcare
            </h2>
            <p className="text-lg opacity-90">
              Visit the Afrivia Healthcare platform to learn more about our healthcare technology solutions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" variant="secondary">
                <Link href="https://healthcare.afrivia.com" target="_blank" rel="noopener noreferrer">
                  Visit Platform
                  <ExternalLink className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                <Link href="/contact">
                  Contact Us
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
