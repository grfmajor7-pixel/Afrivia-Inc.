'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MessageCircle, Mail, Phone, MapPin, Building2, GraduationCap, Users, HelpCircle } from 'lucide-react'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    category: '',
    subject: '',
    message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [site, setSite] = useState<{ contact: Record<string, string> }>({ contact: {} })
  useEffect(() => { fetch('/api/public/site').then((r) => (r.ok ? r.json() : null)).then((d) => d && setSite(d)).catch(() => {}) }, [])
  const phones = (site.contact['contact.whatsapp'] ?? '').split('\n').map((x) => x.trim()).filter(Boolean)
  const EMAIL_LABELS: Record<string, string> = { general: 'General', programs: 'Programs', partnerships: 'Partnerships', media: 'Media', support: 'Technical support' }
  const emails = Object.entries(EMAIL_LABELS).map(([k, l]) => [l, site.contact[`contact.email.${k}`]] as [string, string]).filter(([, a]) => a)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [website, setWebsite] = useState('') // honeypot

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, website })
      })

      if (!response.ok) {
        const d = await response.json().catch(() => ({}))
        setError(Array.isArray(d.details) ? d.details.map((x: { path: string; message: string }) => `${x.path}: ${x.message}`).join(' · ') : d.error || 'Could not send your message.')
        setIsSubmitting(false)
        return
      }
      {
        setIsSubmitting(false)
        setSubmitted(true)

        setTimeout(() => {
          setSubmitted(false)
          setFormData({
            name: '',
            email: '',
            phone: '',
            category: '',
            subject: '',
            message: '',
          })
        }, 3000)
      }
    } catch (error) {
      setError('Network error. Please try again.')
      setIsSubmitting(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Contact Us
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Have questions about our programs, ventures, or opportunities? We'd love to hear from you.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-6">Get in Touch</h2>
                <p className="text-muted-foreground mb-8">
                  Reach out to us through any of the channels below. We typically respond within 24-48 hours.
                </p>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardContent className="pt-6 flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">WhatsApp</h3>
                      <div className="space-y-1">
                        {phones.map((n) => (
                          <a key={n} href={`https://wa.me/${n.replace(/\D/g, '')}`} className="text-sm text-muted-foreground hover:text-foreground block" target="_blank" rel="noopener noreferrer">{n}</a>
                        ))}
                        {phones.length === 0 && <p className="text-sm text-muted-foreground">Contact details will appear here.</p>}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {emails.length > 0 && (
                  <Card>
                    <CardContent className="pt-6 flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Mail className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Email</h3>
                        {emails.map(([label, addr]) => (
                          <a key={label} href={`mailto:${addr}`} className="text-sm text-muted-foreground hover:text-foreground block">{label}: {addr}</a>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardContent className="pt-6 flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Location</h3>
                      <p className="text-sm text-muted-foreground">
                        Monrovia, Liberia
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Enquiry Categories */}
              <div>
                <h3 className="font-semibold mb-4">Enquiry Categories</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: GraduationCap, label: 'Programs' },
                    { icon: Building2, label: 'Ventures' },
                    { icon: Users, label: 'Partnerships' },
                    { icon: HelpCircle, label: 'General' },
                  ].map((item, index) => (
                    <Card key={index} className="hover:border-primary transition-colors cursor-pointer" onClick={() => handleChange('category', item.label)}>
                      <CardContent className="pt-6 flex items-center gap-3">
                        <item.icon className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm font-medium">{item.label}</span>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <Card>
              <CardHeader>
                <CardTitle>Send us a Message</CardTitle>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                      <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold">Message Sent!</h3>
                    <p className="text-muted-foreground">
                      Thank you for reaching out. We'll get back to you soon.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
                    <div aria-hidden className="absolute -left-[9999px]"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="name">Full Name *</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => handleChange('name', e.target.value)}
                          required
                          placeholder="Your full name"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="email">Email *</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            required
                            placeholder="your@email.com"
                          />
                        </div>
                        <div>
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input
                            id="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            placeholder="+231..."
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="category">Enquiry Category *</Label>
                        <Select value={formData.category} onValueChange={(value) => handleChange('category', value ?? '')} required>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="General">General Enquiry</SelectItem>
                            <SelectItem value="Program">Program Enquiry</SelectItem>
                            <SelectItem value="Partnership">Partnership Enquiry</SelectItem>
                            <SelectItem value="Venture">Venture Enquiry</SelectItem>
                            <SelectItem value="Technical Support">Technical Support</SelectItem>
                            <SelectItem value="Media">Media Enquiry</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="subject">Subject *</Label>
                        <Input
                          id="subject"
                          value={formData.subject}
                          onChange={(e) => handleChange('subject', e.target.value)}
                          required
                          placeholder="Brief description of your enquiry"
                        />
                      </div>

                      <div>
                        <Label htmlFor="message">Message *</Label>
                        <Textarea
                          id="message"
                          value={formData.message}
                          onChange={(e) => handleChange('message', e.target.value)}
                          required
                          placeholder="Please provide details about your enquiry..."
                          rows={6}
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? 'Sending...' : 'Send Message'}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  )
}
