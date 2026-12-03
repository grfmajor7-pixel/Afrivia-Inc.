'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Plus, 
  GripVertical, 
  Trash2, 
  Eye, 
  Save,
  ArrowUp,
  ArrowDown,
  Settings
} from 'lucide-react'

const fieldTypes = [
  { value: 'ShortText', label: 'Short Text', icon: 'T' },
  { value: 'LongText', label: 'Long Text', icon: '¶' },
  { value: 'Email', label: 'Email', icon: '@' },
  { value: 'PhoneNumber', label: 'Phone Number', icon: '📞' },
  { value: 'Number', label: 'Number', icon: '#' },
  { value: 'Date', label: 'Date', icon: '📅' },
  { value: 'Time', label: 'Time', icon: '🕐' },
  { value: 'Dropdown', label: 'Dropdown', icon: '▼' },
  { value: 'MultiSelect', label: 'Multi Select', icon: '☑' },
  { value: 'Radio', label: 'Radio Buttons', icon: '●' },
  { value: 'Checkbox', label: 'Checkbox', icon: '☐' },
  { value: 'YesNo', label: 'Yes/No', icon: '❓' },
  { value: 'FileUpload', label: 'File Upload', icon: '📎' },
  { value: 'Address', label: 'Address', icon: '📍' },
  { value: 'Country', label: 'Country', icon: '🌍' },
  { value: 'SectionHeading', label: 'Section Heading', icon: 'H' },
  { value: 'DescriptiveText', label: 'Descriptive Text', icon: 'i' },
]

export default function FormEditorPage({ params }: { params: { id: string } }) {
  const [formName, setFormName] = useState('Afrivia Digital Pathway Registration')
  const [sections, setSections] = useState([
    { id: '1', title: 'Personal Information', description: 'Basic information about the applicant' },
  ])
  const [fields, setFields] = useState([
    { id: 'f1', sectionId: '1', type: 'ShortText', label: 'Full Name', required: true, displayOrder: 0 },
    { id: 'f2', sectionId: '1', type: 'Email', label: 'Email Address', required: true, displayOrder: 1 },
    { id: 'f3', sectionId: '1', type: 'PhoneNumber', label: 'Phone Number', required: true, displayOrder: 2 },
    { id: 'f4', sectionId: '1', type: 'Date', label: 'Date of Birth', required: true, displayOrder: 3 },
  ])
  const [selectedField, setSelectedField] = useState<any>(null)
  const [isFieldDialogOpen, setIsFieldDialogOpen] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)

  const handleAddField = (type: string) => {
    const newField = {
      id: `f${Date.now()}`,
      sectionId: sections[0].id,
      type,
      label: `New ${type}`,
      required: false,
      displayOrder: fields.length,
    }
    setFields([...fields, newField])
    setSelectedField(newField)
    setIsFieldDialogOpen(true)
  }

  const handleUpdateField = (fieldId: string, updates: any) => {
    setFields(fields.map(f => f.id === fieldId ? { ...f, ...updates } : f))
  }

  const handleDeleteField = (fieldId: string) => {
    setFields(fields.filter(f => f.id !== fieldId))
    if (selectedField?.id === fieldId) setSelectedField(null)
  }

  const handleMoveField = (fieldId: string, direction: 'up' | 'down') => {
    const index = fields.findIndex(f => f.id === fieldId)
    if (direction === 'up' && index > 0) {
      const newFields = [...fields]
      ;[newFields[index], newFields[index - 1]] = [newFields[index - 1], newFields[index]]
      newFields.forEach((f, i) => f.displayOrder = i)
      setFields(newFields)
    } else if (direction === 'down' && index < fields.length - 1) {
      const newFields = [...fields]
      ;[newFields[index], newFields[index + 1]] = [newFields[index + 1], newFields[index]]
      newFields.forEach((f, i) => f.displayOrder = i)
      setFields(newFields)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Form Builder</h1>
          <p className="text-muted-foreground">
            Design your application form with drag-and-drop fields
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPreviewMode(!previewMode)}>
            <Eye className="mr-2 h-4 w-4" />
            {previewMode ? 'Edit' : 'Preview'}
          </Button>
          <Button>
            <Save className="mr-2 h-4 w-4" />
            Save Form
          </Button>
        </div>
      </div>

      {previewMode ? (
        <Card>
          <CardHeader>
            <CardTitle>Form Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-2xl font-bold">{formName}</h2>
              {sections.map(section => (
                <div key={section.id} className="space-y-4">
                  <h3 className="text-lg font-semibold">{section.title}</h3>
                  {section.description && (
                    <p className="text-sm text-muted-foreground">{section.description}</p>
                  )}
                  {fields.filter(f => f.sectionId === section.id).map(field => (
                    <div key={field.id} className="space-y-2">
                      <Label>
                        {field.label}
                        {field.required && <span className="text-destructive ml-1">*</span>}
                      </Label>
                      {field.type === 'ShortText' && <Input placeholder="Enter your answer" />}
                      {field.type === 'LongText' && <Textarea placeholder="Enter your answer" rows={3} />}
                      {field.type === 'Email' && <Input type="email" placeholder="your@email.com" />}
                      {field.type === 'PhoneNumber' && <Input type="tel" placeholder="+231..." />}
                      {field.type === 'Date' && <Input type="date" />}
                      {field.type === 'Dropdown' && (
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an option" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="option1">Option 1</SelectItem>
                            <SelectItem value="option2">Option 2</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                      {field.type === 'SectionHeading' && (
                        <h4 className="text-lg font-semibold">{field.label}</h4>
                      )}
                      {field.type === 'DescriptiveText' && (
                        <p className="text-sm text-muted-foreground">{field.label}</p>
                      )}
                    </div>
                  ))}
                </div>
              ))}
              <Button className="w-full">Submit Application</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Field Types Panel */}
          <Card>
            <CardHeader>
              <CardTitle>Field Types</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {fieldTypes.map(type => (
                  <Button
                    key={type.value}
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleAddField(type.value)}
                  >
                    <span className="mr-2">{type.icon}</span>
                    {type.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Form Structure */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Form Structure</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="text-lg font-semibold"
                />
                
                {sections.map(section => (
                  <div key={section.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{section.title}</h3>
                      <Badge>{fields.filter(f => f.sectionId === section.id).length} fields</Badge>
                    </div>
                    {section.description && (
                      <p className="text-sm text-muted-foreground">{section.description}</p>
                    )}
                    
                    <div className="space-y-2">
                      {fields.filter(f => f.sectionId === section.id).map((field, index) => (
                        <div
                          key={field.id}
                          className={`flex items-center gap-2 p-2 rounded border cursor-pointer hover:bg-muted transition-colors ${
                            selectedField?.id === field.id ? 'bg-primary/10 border-primary' : ''
                          }`}
                          onClick={() => setSelectedField(field)}
                        >
                          <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                          <span className="flex-1 text-sm">
                            {field.label}
                            {field.required && <span className="text-destructive ml-1">*</span>}
                          </span>
                          <Badge variant="outline" className="text-xs">{field.type}</Badge>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleMoveField(field.id, 'up')
                            }}
                          >
                            <ArrowUp className="h-3 w-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleMoveField(field.id, 'down')
                            }}
                          >
                            <ArrowDown className="h-3 w-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-destructive"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteField(field.id)
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Field Configuration Dialog */}
      <Dialog open={isFieldDialogOpen} onOpenChange={setIsFieldDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Configure Field</DialogTitle>
          </DialogHeader>
          {selectedField && (
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="validation">Validation</TabsTrigger>
                <TabsTrigger value="options">Options</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Field Label *</Label>
                  <Input
                    value={selectedField.label}
                    onChange={(e) => handleUpdateField(selectedField.id, { label: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={selectedField.description || ''}
                    onChange={(e) => handleUpdateField(selectedField.id, { description: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Placeholder</Label>
                  <Input
                    value={selectedField.placeholder || ''}
                    onChange={(e) => handleUpdateField(selectedField.id, { placeholder: e.target.value })}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={selectedField.required}
                    onCheckedChange={(checked) => handleUpdateField(selectedField.id, { required: checked })}
                  />
                  <Label>Required Field</Label>
                </div>
              </TabsContent>

              <TabsContent value="validation" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Character Limit</Label>
                  <Input
                    type="number"
                    value={selectedField.characterLimit || ''}
                    onChange={(e) => handleUpdateField(selectedField.id, { characterLimit: parseInt(e.target.value) || null })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Validation Rule</Label>
                  <Select
                    value={selectedField.validationRule || ''}
                    onValueChange={(value) => handleUpdateField(selectedField.id, { validationRule: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select validation rule" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Must be valid email</SelectItem>
                      <SelectItem value="phone">Must be valid phone</SelectItem>
                      <SelectItem value="url">Must be valid URL</SelectItem>
                      <SelectItem value="min">Minimum length</SelectItem>
                      <SelectItem value="max">Maximum length</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>

              <TabsContent value="options" className="space-y-4 mt-4">
                {(selectedField.type === 'Dropdown' || selectedField.type === 'Radio' || selectedField.type === 'Checkbox' || selectedField.type === 'MultiSelect') && (
                  <div className="space-y-2">
                    <Label>Options (one per line)</Label>
                    <Textarea
                      value={selectedField.options || ''}
                      onChange={(e) => handleUpdateField(selectedField.id, { options: e.target.value })}
                      rows={4}
                      placeholder="Option 1&#10;Option 2&#10;Option 3"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Conditional Logic</Label>
                  <Textarea
                    value={selectedField.conditionalLogic || ''}
                    onChange={(e) => handleUpdateField(selectedField.id, { conditionalLogic: e.target.value })}
                    rows={3}
                    placeholder="Show this field when..."
                  />
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
