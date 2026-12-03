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
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Eye, Download, CheckCircle2, XCircle, Clock, Image as ImageIcon } from 'lucide-react'

export default function FinancePage() {
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPayment, setSelectedPayment] = useState<any>(null)
  const [isVerifyDialogOpen, setIsVerifyDialogOpen] = useState(false)
  const [verificationNotes, setVerificationNotes] = useState('')

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      const response = await fetch('/api/payments')
      const data = await response.json()
      setPayments(data.payments || [])
    } catch (error) {
      console.error('Failed to fetch payments:', error)
    } finally {
      setLoading(false)
    }
  }
  const [selectedPayment, setSelectedPayment] = useState<any>(null)
  const [isVerifyDialogOpen, setIsVerifyDialogOpen] = useState(false)
  const [verificationNotes, setVerificationNotes] = useState('')

  const stats = {
    total: payments.length,
    pending: payments.filter(p => p.status === 'Awaiting Verification').length,
    verified: payments.filter(p => p.status === 'Verified').length,
    rejected: payments.filter(p => p.status === 'Rejected').length,
    revenue: payments.filter(p => p.status === 'Verified').reduce((sum, p) => sum + p.amount, 0),
  }

  const handleVerify = async (approved: boolean) => {
    try {
      const response = await fetch(`/api/payments/${selectedPayment.id}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verified: approved,
          notes: verificationNotes,
          verifiedBy: 'admin'
        })
      })

      if (response.ok) {
        fetchPayments()
        setIsVerifyDialogOpen(false)
        setSelectedPayment(null)
        setVerificationNotes('')
      }
    } catch (error) {
      console.error('Failed to verify payment:', error)
    }
  }

  const statusColors: Record<string, string> = {
    'Awaiting Verification': 'secondary',
    'Under Review': 'secondary',
    Verified: 'default',
    Rejected: 'destructive',
    'Additional Information Required': 'secondary',
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Finance Dashboard</h1>
        <p className="text-muted-foreground">
          Verify payments and manage financial transactions
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Total Submissions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">Pending Verification</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{stats.verified}</div>
            <p className="text-xs text-muted-foreground">Verified</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{stats.rejected}</div>
            <p className="text-xs text-muted-foreground">Rejected</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">${stats.revenue}</div>
            <p className="text-xs text-muted-foreground">Verified Revenue</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Verification */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Submissions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Applicant</TableHead>
                <TableHead>Program</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">{payment.referenceNumber}</TableCell>
                  <TableCell>{payment.applicantName}</TableCell>
                  <TableCell>{payment.program}</TableCell>
                  <TableCell>
                    {payment.currency} {payment.amount}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{payment.transactionId}</TableCell>
                  <TableCell>
                    <Badge variant={statusColors[payment.status] as any}>
                      {payment.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        setSelectedPayment(payment)
                        setIsVerifyDialogOpen(true)
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Verification Dialog */}
      <Dialog open={isVerifyDialogOpen} onOpenChange={setIsVerifyDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Verify Payment</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Applicant</p>
                  <p className="font-medium">{selectedPayment.applicantName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Reference</p>
                  <p className="font-medium">{selectedPayment.referenceNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Program</p>
                  <p className="font-medium">{selectedPayment.program}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-medium">{selectedPayment.currency} {selectedPayment.amount}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Transaction ID</p>
                  <p className="font-mono text-sm">{selectedPayment.transactionId}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Date</p>
                  <p className="font-medium">{selectedPayment.paymentDate}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Payment Proof</p>
                <div className="border rounded-lg p-4 bg-muted">
                  <div className="flex items-center justify-center h-48 bg-background rounded">
                    <ImageIcon className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <Button variant="outline" size="sm" className="w-full mt-2">
                    <Download className="mr-2 h-4 w-4" />
                    Download Proof
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="verificationNotes">Verification Notes</Label>
                <Textarea
                  id="verificationNotes"
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  rows={3}
                  placeholder="Add notes about this verification..."
                />
              </div>

              <Alert>
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  Please verify the transaction by checking the payment provider records before approving or rejecting.
                </AlertDescription>
              </Alert>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="destructive"
                  onClick={() => handleVerify(false)}
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Reject Payment
                </Button>
                <Button
                  onClick={() => handleVerify(true)}
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Verify & Approve
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
