'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Save } from 'lucide-react'

export default function ContentPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Website Content</h1>
        <p className="text-muted-foreground">
          Manage website content, homepage sections, and general information
        </p>
      </div>

      <Tabs defaultValue="homepage" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="about">About Page</TabsTrigger>
          <TabsTrigger value="contact">Contact Info</TabsTrigger>
          <TabsTrigger value="settings">Site Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="homepage" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Hero Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="heroHeadline">Headline</Label>
                <Input
                  id="heroHeadline"
                  defaultValue="Building Beyond Boundaries. Creating Opportunities."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="heroSubtext">Supporting Text</Label>
                <Textarea
                  id="heroSubtext"
                  defaultValue="AFRIVIA is a forward-looking enterprise developing ventures, initiatives and solutions that create meaningful opportunities, advance innovation and contribute to a more connected and progressive society."
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="heroPrimaryCTA">Primary CTA Text</Label>
                  <Input id="heroPrimaryCTA" defaultValue="Explore AFRIVIA" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heroSecondaryCTA">Secondary CTA Text</Label>
                  <Input id="heroSecondaryCTA" defaultValue="Discover Our Programs" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Introduction Section</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="introHeadline">Headline</Label>
                <Input
                  id="introHeadline"
                  defaultValue="A Vision That Goes Beyond One Industry"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="introText">Content</Label>
                <Textarea
                  id="introText"
                  defaultValue="AFRIVIA is being developed as a diversified enterprise with interests in different sectors. We believe in building solutions, creating opportunities and developing initiatives that address real-world needs."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Button>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </TabsContent>

        <TabsContent value="about" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Who We Are</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="whoWeAre">Content</Label>
                <Textarea
                  id="whoWeAre"
                  defaultValue="AFRIVIA is an emerging, diversified enterprise with ambitions to operate across multiple industries, disciplines and areas of innovation. Our identity is derived from the combination of Africa and Monrovia, representing our African roots and Liberian origin."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Our Story</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ourStory">Content</Label>
                <Textarea
                  id="ourStory"
                  defaultValue="AFRIVIA was born from a vision to create meaningful opportunities and drive innovation within African communities. Our name represents the fusion of our African heritage with our Liberian origin, symbolizing a bridge between tradition and progress."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Vision & Mission</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vision">Vision</Label>
                <Textarea
                  id="vision"
                  defaultValue="To be a leading African enterprise that drives innovation, creates opportunities, and contributes to a more connected and progressive society through diversified ventures and initiatives."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mission">Mission</Label>
                <Textarea
                  id="mission"
                  defaultValue="To develop ventures, programs, and solutions that create meaningful opportunities, advance innovation, and address real-world needs while maintaining our commitment to excellence and integrity."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Button>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </TabsContent>

        <TabsContent value="contact" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="whatsapp1">WhatsApp Number 1</Label>
                  <Input id="whatsapp1" defaultValue="+231775965219" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsapp2">WhatsApp Number 2</Label>
                  <Input id="whatsapp2" defaultValue="+231777515290" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" defaultValue="info@afrivia.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" defaultValue="Monrovia, Liberia" />
              </div>
            </CardContent>
          </Card>

          <Button>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Site Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="siteName">Site Name</Label>
                <Input id="siteName" defaultValue="AFRIVIA INC." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteTagline">Site Tagline</Label>
                <Input id="siteTagline" defaultValue="Building Beyond Boundaries. Creating Opportunities." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteDescription">Site Description</Label>
                <Textarea
                  id="siteDescription"
                  defaultValue="AFRIVIA is a forward-looking enterprise developing ventures, initiatives and solutions that create meaningful opportunities, advance innovation and contribute to a more connected and progressive society."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Button>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  )
}
