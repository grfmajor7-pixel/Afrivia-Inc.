import { loadContent } from '@/lib/content'
import { Card, CardContent } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export default async function AboutPage() {
  const c = await loadContent()
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{c['about.h11']}</h1>
            <p className="text-lg text-muted-foreground">{c['about.p1']}</p>
          </div>
        </div>
      </section>

      {/* Who We Are */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">{c['about.h21']}</h2>
            <p className="text-lg text-muted-foreground">{c['about.p2']}</p>
            <p className="text-lg text-muted-foreground">{c['about.p3']}</p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">{c['about.h22']}</h2>
            <p className="text-lg text-muted-foreground">{c['about.p4']}</p>
            <p className="text-lg text-muted-foreground">{c['about.p5']}</p>
          </div>
        </div>
      </section>

      {/* The Meaning Behind AFRIVIA */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold tracking-tight">{c['about.h23']}</h2>
            <p className="text-lg text-muted-foreground">
              AFRIVIA combines <strong>AFRI</strong> from Africa and <strong>VIA</strong> from Monrovia. The name represents a vision born from African roots and a Liberian origin, with ambitions that extend beyond geographical boundaries.
            </p>
            <p className="text-lg text-muted-foreground">{c['about.p6']}</p>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <h2 className="text-2xl font-bold tracking-tight">{c['about.h24']}</h2>
                <p className="text-muted-foreground">{c['about.p7']}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <h2 className="text-2xl font-bold tracking-tight">{c['about.h25']}</h2>
                <p className="text-muted-foreground">{c['about.p8']}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-4">{c['about.h26']}</h2>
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
            <h2 className="text-3xl font-bold tracking-tight">{c['about.h27']}</h2>
            <p className="text-lg text-muted-foreground">{c['about.p9']}</p>
            <p className="text-lg text-muted-foreground">{c['about.p10']}</p>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-4">{c['about.h28']}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{c['about.p11']}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            <Card className="text-center">
              <CardContent className="pt-6 space-y-4">
                <div className="w-32 h-32 rounded-full bg-muted mx-auto" />
                <div>
                  <h3 className="font-semibold">Leadership profiles coming soon</h3>
                  <p className="text-sm text-muted-foreground">{c['about.p12']}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
