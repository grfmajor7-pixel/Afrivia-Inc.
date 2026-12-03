import { Card, CardContent } from '@/components/ui/card'

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              About AFRIVIA
            </h1>
            <p className="text-lg text-muted-foreground">
              Building Beyond Boundaries. Creating Opportunities.
            </p>
          </div>
        </div>
      </section>

      {/* Who We Are */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Who We Are</h2>
            <p className="text-lg text-muted-foreground">
              AFRIVIA is an emerging, diversified enterprise with ambitions to operate across multiple industries, disciplines and areas of innovation. Our identity is derived from the combination of Africa and Monrovia, representing our African roots and Liberian origin.
            </p>
            <p className="text-lg text-muted-foreground">
              We are not exclusively a healthcare company, educational institution or technology company. AFRIVIA is the overarching corporate brand under which different ventures, initiatives, programs and services can be developed.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Our Story</h2>
            <p className="text-lg text-muted-foreground">
              AFRIVIA was born from a vision to create meaningful opportunities and drive innovation within African communities. Our name represents the fusion of our African heritage with our Liberian origin, symbolizing a bridge between tradition and progress.
            </p>
            <p className="text-lg text-muted-foreground">
              As we grow, we remain committed to developing ventures and initiatives that address real-world needs while creating pathways for advancement and success.
            </p>
          </div>
        </div>
      </section>

      {/* The Meaning Behind AFRIVIA */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">The Meaning Behind AFRIVIA</h2>
            <p className="text-lg text-muted-foreground">
              AFRIVIA combines <strong>AFRI</strong> from Africa and <strong>VIA</strong> from Monrovia. The name represents a vision born from African roots and a Liberian origin, with ambitions that extend beyond geographical boundaries.
            </p>
            <p className="text-lg text-muted-foreground">
              This identity reflects our commitment to honoring our heritage while building bridges to the future through innovation, opportunity, and sustainable growth.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <h2 className="text-2xl font-bold tracking-tight">Our Vision</h2>
                <p className="text-muted-foreground">
                  To be a leading African enterprise that drives innovation, creates opportunities, and contributes to a more connected and progressive society through diversified ventures and initiatives.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <h2 className="text-2xl font-bold tracking-tight">Our Mission</h2>
                <p className="text-muted-foreground">
                  To develop ventures, programs, and solutions that create meaningful opportunities, advance innovation, and address real-world needs while maintaining our commitment to excellence and integrity.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Our Core Values</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { title: 'Innovation', desc: 'Embracing creativity and forward-thinking solutions' },
              { title: 'Integrity', desc: 'Operating with honesty, transparency, and ethical standards' },
              { title: 'Excellence', desc: 'Committed to quality in everything we do' },
              { title: 'Opportunity', desc: 'Creating pathways for growth and advancement' },
              { title: 'Collaboration', desc: 'Working together to achieve shared goals' },
              { title: 'Impact', desc: 'Making a meaningful difference in communities' },
            ].map((value, index) => (
              <Card key={index}>
                <CardContent className="pt-6 space-y-2">
                  <h3 className="font-semibold text-lg">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Our Approach */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">Our Approach</h2>
            <p className="text-lg text-muted-foreground">
              AFRIVIA approaches development with a focus on sustainability, scalability, and social impact. We believe in building solutions that not only address current needs but also create foundations for future growth.
            </p>
            <p className="text-lg text-muted-foreground">
              Our ventures and initiatives are designed to be adaptable, allowing us to respond to emerging opportunities while maintaining our core commitment to excellence and innovation.
            </p>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Leadership & Team</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Meet the people driving AFRIVIA's vision forward.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <Card className="text-center">
              <CardContent className="pt-6 space-y-4">
                <div className="w-32 h-32 rounded-full bg-muted mx-auto" />
                <div>
                  <h3 className="font-semibold">Leadership profiles coming soon</h3>
                  <p className="text-sm text-muted-foreground">Position</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
