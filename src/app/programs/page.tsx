import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { GraduationCap, Calendar, DollarSign, ArrowRight } from 'lucide-react'

export default function ProgramsPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Programs & Initiatives
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explore our diverse programs and initiatives designed to create meaningful opportunities and drive innovation.
            </p>
          </div>
        </div>
      </section>

      {/* Programs Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {/* Afrivia Digital Pathway */}
            <Card className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="h-48 bg-gradient-to-br from-primary/20 to-secondary/20" />
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge>Education & Training</Badge>
                  <Badge variant="outline">Applications Open</Badge>
                </div>
                <CardTitle>Afrivia Digital Pathway</CardTitle>
                <CardDescription>
                  Computer Literacy Training
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  A three-month tuition-free computer literacy initiative designed to equip participants with essential computer skills and practical digital competencies.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Duration: 3 months</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    <span>Tuition: FREE | Registration: $20 USD</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <GraduationCap className="h-4 w-4" />
                    <span>Starts: January 8, 2027</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link href="/programs/afrivia-digital-pathway">
                    View Program
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>

            {/* Research/Thesis Writing Initiative */}
            <Card className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="h-48 bg-gradient-to-br from-secondary/20 to-primary/20" />
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge>Research & Academic Support</Badge>
                  <Badge variant="outline">Ongoing</Badge>
                </div>
                <CardTitle>Research/Thesis Writing Initiative</CardTitle>
                <CardDescription>
                  Academic Research Support
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  A structured academic research support initiative designed to assist undergraduate and graduate students as they navigate research development, thesis preparation, and defense preparation.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <GraduationCap className="h-4 w-4" />
                    <span>Services: Proposal support, statistical analysis, editing</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    <span>Flexible pricing based on services</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link href="/programs/research-support">
                    View Program
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* About Our Programs */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">About Our Programs</h2>
            <p className="text-lg text-muted-foreground">
              AFRIVIA offers a diverse range of programs and initiatives across education, research, technology, professional development, and community engagement. Each program is designed to create meaningful opportunities and address real-world needs.
            </p>
            <p className="text-lg text-muted-foreground">
              From computer literacy training to academic research support, our initiatives are built on the principles of accessibility, excellence, and impact.
            </p>
          </div>
        </div>
      </section>

      {/* Program Categories */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Program Categories</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {[
              'Education & Training',
              'Research & Academic Support',
              'Technology & Innovation',
              'Professional Development',
              'Community Initiatives',
              'Opportunities',
            ].map((category, index) => (
              <Card key={index} className="text-center hover:border-primary transition-colors">
                <CardContent className="pt-6">
                  <p className="font-medium">{category}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
