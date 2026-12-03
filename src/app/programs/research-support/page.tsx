import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'
import { ArrowLeft, GraduationCap, CheckCircle2, MessageCircle, FileText } from 'lucide-react'

export default function ResearchSupportPage() {
  return (
    <div className="flex flex-col">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-6">
        <Button asChild variant="ghost">
          <Link href="/programs">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Programs
          </Link>
        </Button>
      </div>

      {/* Hero Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-2 mb-4">
              <Badge>Research & Academic Support</Badge>
              <Badge variant="outline">Ongoing</Badge>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Research/Thesis Writing Initiative
            </h1>
            <p className="text-2xl text-primary font-semibold mb-4">
              STUCK ON YOUR THESIS OR DISSERTATION?
            </p>
            <p className="text-lg text-muted-foreground">
              Defend with confidence. Finish on time.
            </p>
          </div>
        </div>
      </section>

      {/* Program Details */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="services">Services</TabsTrigger>
                <TabsTrigger value="process">Process</TabsTrigger>
                <TabsTrigger value="integrity">Integrity</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6 mt-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Program Overview</h2>
                  <p className="text-muted-foreground">
                    A structured academic research support initiative designed to assist undergraduate and graduate students as they navigate research development, thesis preparation, data analysis, academic presentation and defense preparation.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4">Who We Help</h2>
                  <Card>
                    <CardContent className="pt-6 space-y-3">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Undergraduate students working on final year projects</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Graduate students developing thesis or dissertations</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Researchers needing support with data analysis</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Students preparing for thesis defense</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="services" className="space-y-6 mt-6">
                <h2 className="text-2xl font-bold mb-4">Our Services</h2>
                <div className="space-y-4">
                  {[
                    {
                      title: 'Proposal & Literature Review Support',
                      description: 'Guidance on developing research proposals and conducting comprehensive literature reviews.',
                    },
                    {
                      title: 'Statistical Analysis & Data Visualization',
                      description: 'Assistance with data analysis using appropriate statistical tools and creating effective data visualizations.',
                    },
                    {
                      title: 'Editing, Formatting & Similarity Checks',
                      description: 'Professional editing services to ensure academic standards and proper formatting according to institutional requirements.',
                    },
                    {
                      title: 'Defense Slides & Coaching',
                      description: 'Support in creating compelling presentation slides and coaching for successful thesis defense.',
                    },
                  ].map((service, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-start gap-3">
                          <FileText className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                          {service.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">{service.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="process" className="space-y-6 mt-6">
                <h2 className="text-2xl font-bold mb-4">How It Works</h2>
                <div className="space-y-4">
                  {[
                    {
                      step: '1',
                      title: 'Contact Us',
                      description: 'Reach out via WhatsApp or email to discuss your research needs.',
                    },
                    {
                      step: '2',
                      title: 'Consultation',
                      description: 'Schedule a consultation to understand your requirements and timeline.',
                    },
                    {
                      step: '3',
                      title: 'Service Selection',
                      description: 'Choose the services you need based on your research stage.',
                    },
                    {
                      step: '4',
                      title: 'Work Together',
                      description: 'Collaborate with our team to complete your research work.',
                    },
                  ].map((item, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                            {item.step}
                          </span>
                          {item.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="integrity" className="space-y-6 mt-6">
                <h2 className="text-2xl font-bold mb-4">Academic Integrity</h2>
                <Card className="border-primary">
                  <CardContent className="pt-6 space-y-4">
                    <p className="text-muted-foreground">
                  <strong className="text-foreground">Important:</strong> AFRIVIA positions itself as a legitimate academic research support and coaching service. We do not advertise or support:
                </p>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li className="flex items-start gap-2">
                        <span className="text-destructive">✗</span>
                        <span>Fabricated research or falsified data</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-destructive">✗</span>
                        <span>Plagiarism or ghostwriting services</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-destructive">✗</span>
                        <span>Guaranteed academic outcomes</span>
                      </li>
                    </ul>
                    <p className="text-sm text-muted-foreground pt-4">
                      Our role is to provide guidance, support, and coaching to help students develop their own research capabilities and produce original academic work.
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Get Started Today</h2>
            <p className="text-lg text-muted-foreground">
              DM or WhatsApp us to discuss your research support needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <Link href="https://wa.me/231775965219" target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  WhatsApp: +231775965219
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="https://wa.me/231777515290" target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  WhatsApp: +231777515290
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">
              Need Research Support?
            </h2>
            <p className="text-lg opacity-90">
              Contact us today to discuss how we can help you succeed with your thesis or dissertation.
            </p>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact">
                Contact Us
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
