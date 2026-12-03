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
import { Plus, Edit, Trash2, ExternalLink } from 'lucide-react'

export default function VenturesPage() {
  const [ventures, setVentures] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingVenture, setEditingVenture] = useState<any>(null)

  useEffect(() => {
    fetchVentures()
  }, [])

  const fetchVentures = async () => {
    try {
      const response = await fetch('/api/ventures')
      const data = await response.json()
      setVentures(data.ventures || [])
    } catch (error) {
      console.error('Failed to fetch ventures:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.target as HTMLFormElement)
    const data = Object.fromEntries(formData.entries())

    try {
      const response = await fetch('/api/ventures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, createdBy: 'admin' })
      })
      if (response.ok) {
        fetchVentures()
        setIsDialogOpen(false)
        setEditingVenture(null)
      }
    } catch (error) {
      console.error('Failed to save venture:', error)
    }
  }
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingVenture, setEditingVenture] = useState<any>(null)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement save logic
    setIsDialogOpen(false)
    setEditingVenture(null)
  }

  const handleEdit = (venture: any) => {
    setEditingVenture(venture)
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    // TODO: Implement delete logic
    setVentures(ventures.filter(v => v.id !== id))
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ventures</h1>
          <p className="text-muted-foreground">
            Manage AFRIVIA's ventures and subsidiary companies
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingVenture(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Venture
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingVenture ? 'Edit Venture' : 'Add New Venture'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Venture Name *</Label>
                  <Input id="name" defaultValue={editingVenture?.name} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">URL Slug *</Label>
                  <Input id="slug" defaultValue={editingVenture?.slug} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry *</Label>
                <Input id="industry" defaultValue={editingVenture?.industry} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shortDescription">Short Description *</Label>
                <Textarea
                  id="shortDescription"
                  defaultValue={editingVenture?.shortDescription}
                  rows={2}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullDescription">Full Description</Label>
                <Textarea
                  id="fullDescription"
                  defaultValue={editingVenture?.fullDescription}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="websiteUrl">Website URL</Label>
                  <Input id="websiteUrl" defaultValue={editingVenture?.websiteUrl} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input id="contactEmail" type="email" defaultValue={editingVenture?.contactEmail} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select defaultValue={editingVenture?.status || 'Draft'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Published">Published</SelectItem>
                      <SelectItem value="InDevelopment">In Development</SelectItem>
                      <SelectItem value="ComingSoon">Coming Soon</SelectItem>
                      <SelectItem value="Archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <Switch id="featured" defaultChecked={editingVenture?.isFeatured} />
                  <Label htmlFor="featured">Featured Venture</Label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Venture</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Ventures</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ventures.map((venture) => (
                <TableRow key={venture.id}>
                  <TableCell className="font-medium">{venture.name}</TableCell>
                  <TableCell>{venture.industry}</TableCell>
                  <TableCell>
                    <Badge variant={venture.status === 'Published' ? 'default' : 'secondary'}>
                      {venture.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {venture.isFeatured ? <Badge>Yes</Badge> : <Badge variant="outline">No</Badge>}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="icon" variant="ghost" onClick={() => handleEdit(venture)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(venture.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" asChild>
                        <a href={`/ventures/${venture.slug}`} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4" />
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
