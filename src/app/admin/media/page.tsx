'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Upload, Search, Image as ImageIcon, FileText, Download, Trash2, Copy } from 'lucide-react'

export default function MediaLibraryPage() {
  const [media, setMedia] = useState([
    { id: '1', name: 'hero-banner.jpg', type: 'image', size: '2.4 MB', category: 'ProgramBanner', uploadedAt: '2024-12-01' },
    { id: '2', name: 'afrivia-logo.png', type: 'image', size: '156 KB', category: 'Logo', uploadedAt: '2024-12-01' },
  ])
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const filteredMedia = media.filter(m => {
    const matchesSearch = searchQuery === '' || m.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || m.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const handleUpload = () => {
    // TODO: Implement file upload
    console.log('Upload triggered')
  }

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url)
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Media Library</h1>
          <p className="text-muted-foreground">
            Manage images, documents, and media assets
          </p>
        </div>
        <Button>
          <Upload className="mr-2 h-4 w-4" />
          Upload Media
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search media..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="ProgramBanner">Program Banners</SelectItem>
                <SelectItem value="Logo">Logos</SelectItem>
                <SelectItem value="Gallery">Gallery</SelectItem>
                <SelectItem value="Document">Documents</SelectItem>
                <SelectItem value="Profile">Profile</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Media Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {filteredMedia.map((item) => (
          <Card key={item.id} className="overflow-hidden group">
            <div className="aspect-square bg-muted relative">
              {item.type === 'image' ? (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  <ImageIcon className="h-12 w-12 text-muted-foreground" />
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  <FileText className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
            </div>
            <CardContent className="p-3">
              <p className="text-sm font-medium truncate">{item.name}</p>
              <div className="flex items-center justify-between mt-2">
                <Badge variant="outline" className="text-xs">{item.category}</Badge>
                <Button size="icon" variant="ghost" className="h-7 w-7">
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
