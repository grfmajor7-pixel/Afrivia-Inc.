'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Calendar, Clock, Users } from 'lucide-react'

export default function SchedulingPage() {
  const [config, setConfig] = useState({
    maxDaysPerWeek: 2,
    weeklyTrainingHours: 4,
    sessionDuration: 60,
    numberOfSessions: 8,
    maxClassCapacity: 25,
    availableWeekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    availableTimeRanges: ['Morning (8AM-12PM)', 'Afternoon (12PM-4PM)', 'Evening (4PM-8PM)'],
  })

  const applicants = [
    { id: '1', name: 'John Doe', preferredDays: ['Monday', 'Wednesday'], preferredTime: 'Evening' },
    { id: '2', name: 'Jane Smith', preferredDays: ['Tuesday', 'Thursday'], preferredTime: 'Morning' },
  ]

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Scheduling Configuration</h1>
        <p className="text-muted-foreground">
          Configure program schedules and view applicant availability
        </p>
      </div>

      <Tabs defaultValue="configuration" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="availability">Applicant Availability</TabsTrigger>
        </TabsList>

        <TabsContent value="configuration" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Program Scheduling Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maxDays">Max Days Per Week</Label>
                  <Input
                    id="maxDays"
                    type="number"
                    value={config.maxDaysPerWeek}
                    onChange={(e) => setConfig({ ...config, maxDaysPerWeek: parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weeklyHours">Weekly Training Hours</Label>
                  <Input
                    id="weeklyHours"
                    type="number"
                    value={config.weeklyTrainingHours}
                    onChange={(e) => setConfig({ ...config, weeklyTrainingHours: parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sessionDuration">Session Duration (minutes)</Label>
                  <Input
                    id="sessionDuration"
                    type="number"
                    value={config.sessionDuration}
                    onChange={(e) => setConfig({ ...config, sessionDuration: parseInt(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sessions">Number of Sessions</Label>
                  <Input
                    id="sessions"
                    type="number"
                    value={config.numberOfSessions}
                    onChange={(e) => setConfig({ ...config, numberOfSessions: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Available Weekdays</Label>
                <div className="grid grid-cols-4 gap-2">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                    <div key={day} className="flex items-center space-x-2">
                      <Checkbox
                        id={day}
                        checked={config.availableWeekdays.includes(day)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setConfig({ ...config, availableWeekdays: [...config.availableWeekdays, day] })
                          } else {
                            setConfig({ ...config, availableWeekdays: config.availableWeekdays.filter(d => d !== day) })
                          }
                        }}
                      />
                      <Label htmlFor={day} className="text-sm">{day}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Available Time Ranges</Label>
                <div className="grid grid-cols-3 gap-2">
                  {['Morning (8AM-12PM)', 'Afternoon (12PM-4PM)', 'Evening (4PM-8PM)'].map(time => (
                    <div key={time} className="flex items-center space-x-2">
                      <Checkbox
                        id={time}
                        checked={config.availableTimeRanges.includes(time)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setConfig({ ...config, availableTimeRanges: [...config.availableTimeRanges, time] })
                          } else {
                            setConfig({ ...config, availableTimeRanges: config.availableTimeRanges.filter(t => t !== time) })
                          }
                        }}
                      />
                      <Label htmlFor={time} className="text-sm">{time}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="capacity">Max Class Capacity</Label>
                  <Input
                    id="capacity"
                    type="number"
                    value={config.maxClassCapacity}
                    onChange={(e) => setConfig({ ...config, maxClassCapacity: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <Button>Save Configuration</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="availability" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Applicant Availability Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Preferred Days</TableHead>
                    <TableHead>Preferred Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applicants.map((applicant) => (
                    <TableRow key={applicant.id}>
                      <TableCell className="font-medium">{applicant.name}</TableCell>
                      <TableCell>{applicant.preferredDays.join(', ')}</TableCell>
                      <TableCell>{applicant.preferredTime}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
