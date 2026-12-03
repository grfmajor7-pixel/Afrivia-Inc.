'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Edit, Trash2, ExternalLink, Eye } from 'lucide-react'

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProgram, setEditingProgram] = useState<any>(null)

  useEffect(() => {
    fetchPrograms()
  }, [])

  const fetchPrograms = async () => {
    try {
      const response = await fetch('/api/programs')
      const data = await response.json()
      setPrograms(data.programs || [])
    } catch (error) {
      console.error('Failed to fetch programs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.target as HTMLFormElement)
    const data = Object.fromEntries(formData.entries())

    try {
      const response = await fetch('/api/programs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, createdBy: 'admin' })
      })
      if (response.ok) {
        fetchPrograms()
        setIsDialogOpen(false)
        setEditingProgram(null)
      }
    } catch (error) {
      console.error('Failed to save program:', error)
    }
  }

  const handleEdit = (program: any) => {
    setEditingProgram(program)
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    // TODO: Implement delete logic
    setPrograms(programs.filter(p => p.id !== id))
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Programs & Initiatives</h1>
          <p className="text-muted-foreground">
            Manage programs, training initiatives, and opportunities
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingProgram(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Program
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProgram ? 'Edit Program' : 'Add New Program'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave}>
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="financial">Financial</TabsTrigger>
                  <TabsTrigger value="scheduling">Scheduling</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Program Title *</Label>
                      <Input id="title" defaultValue={editingProgram?.title} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="slug">URL Slug *</Label>
                      <Input id="slug" defaultValue={editingProgram?.slug} required />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select defaultValue={editingProgram?.category}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Education & Training">Education & Training</SelectItem>
                          <SelectItem value="Research & Academic Support">Research & Academic Support</SelectItem>
                          <SelectItem value="Technology & Innovation">Technology & Innovation</SelectItem>
                          <SelectItem value="Professional Development">Professional Development</SelectItem>
                          <SelectItem value="Community Initiatives">Community Initiatives</SelectItem>
                          <SelectItem value="Opportunities">Opportunities</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="programType">Program Type</Label>
                      <Input id="programType" defaultValue={editingProgram?.programType} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shortDescription">Short Description *</Label>
                    <Textarea
                      id="shortDescription"
                      defaultValue={editingProgram?.shortDescription}
                      rows={2}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fullDescription">Full Description</Label>
                    <Textarea
                      id="fullDescription"
                      defaultValue={editingProgram?.fullDescription}
                      rows={6}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="status">Status</Label>
                      <Select defaultValue={editingProgram?.status || 'Draft'}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Draft">Draft</SelectItem>
                          <SelectItem value="Scheduled">Scheduled</SelectItem>
                          <SelectItem value="Published">Published</SelectItem>
                          <SelectItem value="ApplicationsOpen">Applications Open</SelectItem>
                          <SelectItem value="ApplicationsClosed">Applications Closed</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                          <SelectItem value="Archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center space-x-2 pt-6">
                      <Switch id="featured" defaultChecked={editingProgram?.isFeatured} />
                      <Label htmlFor="featured">Featured Program</Label>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="details" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="objectives">Program Objectives</Label>
                    <Textarea
                      id="objectives"
                      placeholder="Enter each objective on a new line"
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="targetAudience">Target Audience</Label>
                    <Input id="targetAudience" defaultValue={editingProgram?.targetAudience} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="eligibility">Eligibility Requirements</Label>
                    <Textarea
                      id="eligibility"
                      defaultValue={editingProgram?.eligibilityRequirements}
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="benefits">Benefits</Label>
                    <Textarea
                      id="benefits"
                      placeholder="Enter each benefit on a new line"
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration</Label>
                      <Input id="duration" defaultValue={editingProgram?.duration} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input id="location" defaultValue={editingProgram?.location} />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="financial" className="space-y-4 mt-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="tuitionFee">Tuition Fee</Label>
                      <Input id="tuitionFee" type="number" defaultValue={editingProgram?.tuitionFee} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="registrationFee">Registration Fee</Label>
                      <Input id="registrationFee" type="number" defaultValue={editingProgram?.registrationFee} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="currency">Currency</Label>
                      <Select defaultValue={editingProgram?.currency || 'USD'}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="LRD">LRD</SelectItem>
                          <SelectItem value="EUR">EUR</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentInstructions">Payment Instructions</Label>
                    <Textarea
                      id="paymentInstructions"
                      defaultValue={editingProgram?.paymentInstructions}
                      rows={4}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch id="applicationEnabled" defaultChecked={editingProgram?.applicationEnabled} />
                    <Label htmlFor="applicationEnabled">Enable Applications</Label>
                  </div>
                </TabsContent>

                <TabsContent value="scheduling" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="registrationOpen">Registration Open Date</Label>
                      <Input id="registrationOpen" type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="registrationClose">Registration Close Date</Label>
                      <Input id="registrationClose" type="date" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="programStart">Program Start Date</Label>
                      <Input id="programStart" type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="programEnd">Program End Date</Label>
                      <Input id="programEnd" type="date" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="maxDaysPerWeek">Max Days Per Week</Label>
                      <Input id="maxDaysPerWeek" type="number" defaultValue={2} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="weeklyHours">Weekly Training Hours</Label>
                      <Input id="weeklyHours" type="number" defaultValue={4} />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-end gap-2 pt-4 border-t mt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Program</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Programs</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Applications</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {programs.map((program) => (
                <TableRow key={program.id}>
                  <TableCell className="font-medium">{program.title}</TableCell>
                  <TableCell>{program.category}</TableCell>
                  <TableCell>
                    <Badge variant={program.status === 'Published' ? 'default' : 'secondary'}>
                      {program.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {program.applicationEnabled ? (
                      <Badge>Enabled</Badge>
                    ) : (
                      <Badge variant="outline">Disabled</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(program)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(program.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" asChild>
                        <a href={`/programs/${program.slug}`} target="_blank" rel="noopener noreferrer">
                          <Eye className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
