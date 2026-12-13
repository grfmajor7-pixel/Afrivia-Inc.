'use client'

import { ExtraQuestions } from '@/components/extra-questions'

import { useParams } from 'next/navigation'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle2, Upload, AlertCircle } from 'lucide-react'

export default function ApplicationPage() {
  const { slug } = useParams<{ slug: string }>()
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    whatsappNumber: '',
    residentialLocation: '',
    educationalBackground: '',
    currentOccupation: '',
    computerExperience: '',
    reasonForParticipation: '',
    emergencyContact: '',
    emergencyPhone: '',
    preferredDays: [] as string[],
    preferredTime: '',
    agreeToTerms: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    setError('')
    const extra = Object.fromEntries([...new FormData(e.target as HTMLFormElement)].filter(([k]) => k.startsWith('q:')).map(([k, v]) => [k.slice(2), v]))
    try {
      const found = await (await fetch('/api/public/programs?slug=' + encodeURIComponent(slug))).json()
      const formId = found.programs?.[0]?.forms?.[0]?.id
      if (!formId) throw new Error('This program is not accepting applications yet.')
      const { fullName, email, phone, ...details } = formData
      const res = await fetch('/api/applications', { method: 'POST', body: JSON.stringify({ formId, applicantName: fullName, applicantEmail: email, applicantPhone: phone, details: { ...details, ...extra } }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setReference(data.referenceNumber)
      setSubmitted(true)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold">Application Submitted!</h2>
            <p className="text-muted-foreground">
              Thank you for your application. Your application has been received.
            </p>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm font-medium">Reference Number</p>
              <p className="text-lg font-bold">{reference}</p>
            </div>
            <Button asChild className="w-full">
              <a href="/">Return to Home</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Afrivia Digital Pathway Registration</CardTitle>
            <p className="text-muted-foreground">
              Complete the form below to register for the Digital Pathway program.
            </p>
          </CardHeader>
          <CardContent>
            <Alert className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Registration fee: <strong>$20 USD</strong>. Payment proof is required before submission.
              </AlertDescription>
            </Alert>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && <p role="alert" className="text-destructive">{error}</p>}
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Personal Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender *</Label>
                    <Select value={formData.gender} onValueChange={(value) => handleChange('gender', value)} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="whatsappNumber">WhatsApp Number *</Label>
                    <Input
                      id="whatsappNumber"
                      type="tel"
                      value={formData.whatsappNumber}
                      onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="residentialLocation">Residential Location *</Label>
                    <Input
                      id="residentialLocation"
                      value={formData.residentialLocation}
                      onChange={(e) => handleChange('residentialLocation', e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Educational & Professional */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Educational & Professional Background</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="educationalBackground">Educational Background *</Label>
                  <Textarea
                    id="educationalBackground"
                    value={formData.educationalBackground}
                    onChange={(e) => handleChange('educationalBackground', e.target.value)}
                    rows={2}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currentOccupation">Current Occupation/Student Status *</Label>
                  <Input
                    id="currentOccupation"
                    value={formData.currentOccupation}
                    onChange={(e) => handleChange('currentOccupation', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="computerExperience">Previous Computer Experience *</Label>
                  <Textarea
                    id="computerExperience"
                    value={formData.computerExperience}
                    onChange={(e) => handleChange('computerExperience', e.target.value)}
                    rows={2}
                    required
                  />
                </div>
              </div>

              {/* Program Motivation */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Why do you want to participate?</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="reasonForParticipation">Your motivation *</Label>
                  <Textarea
                    id="reasonForParticipation"
                    value={formData.reasonForParticipation}
                    onChange={(e) => handleChange('reasonForParticipation', e.target.value)}
                    rows={3}
                    required
                  />
                </div>
              </div>

              {/* Availability */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Preferred Schedule</h3>
                <p className="text-sm text-muted-foreground">
                  Select up to 2 preferred days per week
                </p>
                
                <div className="space-y-2">
                  <Label>Preferred Days (Max 2)</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                      <div key={day} className="flex items-center space-x-2">
                    <Checkbox
                      id={day}
                      checked={formData.preferredDays.includes(day)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          if (formData.preferredDays.length < 2) {
                            handleChange('preferredDays', [...formData.preferredDays, day])
                          }
                        } else {
                          handleChange('preferredDays', formData.preferredDays.filter(d => d !== day))
                        }
                      }}
                    />
                    <Label htmlFor={day} className="text-sm">{day}</Label>
                  </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="preferredTime">Preferred Time</Label>
                  <Select value={formData.preferredTime} onValueChange={(value) => handleChange('preferredTime', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select preferred time" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">Morning</SelectItem>
                      <SelectItem value="afternoon">Afternoon</SelectItem>
                      <SelectItem value="evening">Evening</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Emergency Contact (Optional)</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContact">Emergency Contact Name</Label>
                    <Input
                      id="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={(e) => handleChange('emergencyContact', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emergencyPhone">Emergency Contact Phone</Label>
                    <Input
                      id="emergencyPhone"
                      type="tel"
                      value={formData.emergencyPhone}
                      onChange={(e) => handleChange('emergencyPhone', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Payment Information</h3>
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Payment Method:</strong> Mobile Money<br />
                    <strong>Account:</strong> +231888639766 (Munyah Tamba Musa)<br />
                    <strong>Amount:</strong> $20 USD
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <Label htmlFor="transactionId">Transaction ID/Reference *</Label>
                  <Input
                    id="transactionId"
                    placeholder="Enter your transaction reference"
                    required
                  />
                </div>

                <p className="text-sm">After applying, keep your reference number and <a className="underline" href="/payment-proof" target="_blank">upload your payment proof</a>.</p>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="paymentDeclaration"
                    required
                  />
                  <Label htmlFor="paymentDeclaration" className="text-sm">
                    I confirm that I have made the payment of $20 USD as shown in the uploaded proof
                  </Label>
                </div>
              </div>

              {/* Terms */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="terms"
                  checked={formData.agreeToTerms}
                  onCheckedChange={(checked) => handleChange('agreeToTerms', checked)}
                  required
                />
                <Label htmlFor="terms" className="text-sm">
                  I agree to the terms and conditions and consent to the collection of my personal data for this application
                </Label>
              </div>

              <ExtraQuestions slug={slug} />

              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
