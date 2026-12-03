import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'
import { ArrowLeft, Calendar, DollarSign, GraduationCap, Clock, CheckCircle2, MessageCircle } from 'lucide-react'

export default function DigitalPathwayPage() {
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
              <Badge>Education & Training</Badge>
              <Badge variant="outline">Applications Open</Badge>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Afrivia Digital Pathway
            </h1>
            <p className="text-2xl text-primary font-semibold mb-4">
              Learn. Practice. Build Your Future.
            </p>
            <p className="text-lg text-muted-foreground">
              A three-month tuition-free computer literacy initiative designed to equip participants with essential computer skills and practical digital competencies.
            </p>
          </div>
        </div>
      </section>

      {/* Quick Info */}
      <section className="py-12 bg-background border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <Clock className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-sm font-medium">Duration</p>
              <p className="text-sm text-muted-foreground">3 months</p>
            </div>
            <div className="text-center">
              <DollarSign className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-sm font-medium">Tuition</p>
              <p className="text-sm text-muted-foreground">FREE</p>
            </div>
            <div className="text-center">
              <Calendar className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-sm font-medium">Registration</p>
              <p className="text-sm text-muted-foreground">$20 USD</p>
            </div>
            <div className="text-center">
              <GraduationCap className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-sm font-medium">Starts</p>
              <p className="text-sm text-muted-foreground">Jan 8, 2027</p>
            </div>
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
                <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                <TabsTrigger value="eligibility">Eligibility</TabsTrigger>
                <TabsTrigger value="faq">FAQ</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6 mt-6">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Program Overview</h2>
                  <p className="text-muted-foreground">
                    Afrivia Digital Pathway is a comprehensive computer literacy training program designed for individuals who want to develop essential digital skills. Whether you're a student, professional, or someone looking to enhance your computer knowledge, this program provides practical, hands-on training.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4">What You'll Learn</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      'Basic computer operations',
                      'Microsoft Office suite',
                      'Internet navigation',
                      'Graphic design fundamentals',
                      'Digital communication',
                      'File management',
                    ].map((item, index) => (
                      <Card key={index}>
                        <CardContent className="pt-6 flex items-start gap-3">
                          <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{item}</span>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold mb-4">Important Dates</h2>
                  <Card>
                    <CardContent className="pt-6 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Registration Period</span>
                        <span className="font-medium">December 10, 2026 – January 5, 2027</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Classes Begin</span>
                        <span className="font-medium">January 8, 2027</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Program Duration</span>
                        <span className="font-medium">3 months</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="curriculum" className="space-y-6 mt-6">
                <h2 className="text-2xl font-bold mb-4">Curriculum</h2>
                <div className="space-y-4">
                  {[
                    'Introduction to Computer',
                    'Microsoft Paint',
                    'Microsoft Word',
                    'Microsoft Excel',
                    'Microsoft PowerPoint',
                    'Microsoft Publisher',
                    'Microsoft Access',
                    'Graphics Designs',
                    'Internet Navigation',
                  ].map((module, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                            {index + 1}
                          </span>
                          {module}
                        </CardTitle>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="eligibility" className="space-y-6 mt-6">
                <h2 className="text-2xl font-bold mb-4">Eligibility & Requirements</h2>
                <Card>
                  <CardContent className="pt-6 space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Who Can Apply</h3>
                      <p className="text-sm text-muted-foreground">
                        This program is open to anyone interested in developing computer literacy skills. No prior computer experience is required.
                      </p>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">Requirements</h3>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Complete registration form</li>
                        <li>• Pay $20 USD registration fee</li>
                        <li>• Commit to attending scheduled classes</li>
                        <li>• Have access to a computer for practice (recommended)</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="faq" className="space-y-6 mt-6">
                <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
                <div className="space-y-4">
                  {[
                    {
                      q: 'Is the program really free?',
                      a: 'Yes, the tuition is completely free. There is only a $20 USD registration fee to cover administrative costs.',
                    },
                    {
                      q: 'Do I need prior computer experience?',
                      a: 'No prior experience is required. This program is designed for beginners.',
                    },
                    {
                      q: 'What is the class schedule?',
                      a: 'Class schedules will be determined based on participant availability. You can indicate your preferred days and times during registration.',
                    },
                    {
                      q: 'Will I receive a certificate?',
                      a: 'Yes, participants who complete the program will receive a certificate of completion.',
                    },
                  ].map((faq, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-base">{faq.q}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">{faq.a}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Have Questions?</h2>
            <p className="text-lg text-muted-foreground">
              Contact us via WhatsApp for more information about the program.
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
              Ready to Start Your Digital Journey?
            </h2>
            <p className="text-lg opacity-90">
              Register now to secure your spot in the Afrivia Digital Pathway program.
            </p>
            <Button asChild size="lg" variant="secondary">
              <Link href="/apply/digital-pathway">
                Apply Now
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
