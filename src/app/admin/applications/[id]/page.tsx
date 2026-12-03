'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ArrowLeft, FileText, Download, MessageSquare, History, CheckCircle2, XCircle, Clock, UserCircle } from 'lucide-react'

export default function ApplicationDetailPage({ params }: { params: { id: string } }) {
  const [application, setApplication] = useState({
    id: '1',
    referenceNumber: 'AFR-2024-ABC123',
    applicantName: 'John Doe',
    applicantEmail: 'john@example.com',
    applicantPhone: '+231775965219',
    program: 'Afrivia Digital Pathway',
    status: 'Submitted',
    submittedAt: '2024-12-01 10:30 AM',
    answers: {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '+231775965219',
      dateOfBirth: '1995-05-15',
      gender: 'Male',
      whatsappNumber: '+231775965219',
      residentialLocation: 'Monrovia, Liberia',
      educationalBackground: 'Bachelor\'s in Computer Science',
      currentOccupation: 'Software Developer',
      computerExperience: 'Basic proficiency in Microsoft Office',
      reasonForParticipation: 'I want to improve my computer skills to advance my career',
      preferredDays: ['Monday', 'Wednesday'],
      preferredTime: 'Evening',
    },
    paymentStatus: 'Awaiting Verification',
    documents: [
      { name: 'payment_proof.jpg', type: 'image/jpeg', size: '245 KB' },
    ],
    notes: [],
  })

  const [newNote, setNewNote] = useState('')
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)

  const handleStatusChange = (newStatus: string) => {
    setApplication({ ...application, status: newStatus })
  }

  const handleAddNote = () => {
    if (newNote.trim()) {
      setApplication({
        ...application,
        notes: [
          ...application.notes,
          { id: Date.now(), text: newNote, author: 'Admin', date: new Date().toISOString() },
        ],
      })
      setNewNote('')
    }
  }

  const statusColors: Record<string, string> = {
    Submitted: 'default',
    UnderReview: 'secondary',
    Shortlisted: 'secondary',
    Accepted: 'default',
    Rejected: 'destructive',
    Waitlisted: 'secondary',
    Withdrawn: 'outline',
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <a href="/admin/applications">
            <ArrowLeft className="h-4 w-4" />
          </a>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Application Details</h1>
          <p className="text-muted-foreground">
            Reference: {application.referenceNumber}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applicant Information */}
          <Card>
            <CardHeader>
              <CardTitle>Applicant Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <UserCircle className="h-8 w-8 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold">{application.applicantName}</h3>
                  <p className="text-sm text-muted-foreground">{application.applicantEmail}</p>
                  <p className="text-sm text-muted-foreground">{application.applicantPhone}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div>
                  <p className="text-sm text-muted-foreground">Program</p>
                  <p className="font-medium">{application.program}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Submitted</p>
                  <p className="font-medium">{application.submittedAt}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Application Answers */}
          <Card>
            <CardHeader>
              <CardTitle>Application Responses</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(application.answers).map(([key, value]) => (
                <div key={key} className="space-y-1">
                  <p className="text-sm font-medium capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {Array.isArray(value) ? value.join(', ') : String(value)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader>
              <CardTitle>Submitted Documents</CardTitle>
            </CardHeader>
            <CardContent>
              {application.documents.length === 0 ? (
                <p className="text-sm text-muted-foreground">No documents submitted</p>
              ) : (
                <div className="space-y-2">
                  {application.documents.map((doc: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">{doc.size}</p>
                        </div>
                      </div>
                      <Button size="icon" variant="ghost">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Internal Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Add an internal note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  rows={2}
                />
                <Button onClick={handleAddNote}>Add</Button>
              </div>

              {application.notes.length === 0 ? (
                <p className="text-sm text-muted-foreground">No notes yet</p>
              ) : (
                <div className="space-y-3">
                  {application.notes.map((note: any) => (
                    <div key={note.id} className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{note.author}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(note.date).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm">{note.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle>Application Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Current Status</p>
                <Badge variant={statusColors[application.status] as any} className="text-sm">
                  {application.status}
                </Badge>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Change Status</p>
                <Select value={application.status} onValueChange={handleStatusChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Submitted">Submitted</SelectItem>
                    <SelectItem value="UnderReview">Under Review</SelectItem>
                    <SelectItem value="Shortlisted">Shortlisted</SelectItem>
                    <SelectItem value="Accepted">Accepted</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                    <SelectItem value="Waitlisted">Waitlisted</SelectItem>
                    <SelectItem value="Withdrawn">Withdrawn</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 space-y-2">
                <Button className="w-full" variant="outline">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Contact Applicant
                </Button>
                <Button className="w-full" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Export Application
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Payment Status */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-yellow-600" />
                <span className="font-medium">{application.paymentStatus}</span>
              </div>
              <Button className="w-full" variant="outline" size="sm">
                Review Payment
              </Button>
            </CardContent>
          </Card>

          {/* History */}
          <Card>
            <CardHeader>
              <CardTitle>Status History</CardTitle>
            </CardHeader>
            <CardContent>
              <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <History className="mr-2 h-4 w-4" />
                    View History
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Status Change History</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Submitted</p>
                        <p className="text-xs text-muted-foreground">{application.submittedAt}</p>
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
