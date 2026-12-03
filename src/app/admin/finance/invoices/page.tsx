'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Download, Share2, Mail, MessageSquare, FileText } from 'lucide-react'

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([
    {
      id: '1',
      invoiceNumber: 'INV-2024-001',
      applicantName: 'John Doe',
      referenceNumber: 'AFR-2024-ABC123',
      programName: 'Afrivia Digital Pathway',
      amount: 20,
      currency: 'USD',
      status: 'Issued',
      issuedAt: '2024-12-01',
      transactionRef: 'TXN-789456',
    },
  ])

  const statusColors: Record<string, string> = {
    Issued: 'default',
    Sent: 'secondary',
    Delivered: 'default',
    Paid: 'default',
    Cancelled: 'destructive',
  }

  const handleDownload = (invoiceId: string) => {
    // TODO: Implement PDF generation
    console.log('Downloading invoice:', invoiceId)
  }

  const handleShareWhatsApp = (invoice: any) => {
    const message = `Your invoice ${invoice.invoiceNumber} for ${invoice.programName} is ready. Amount: ${invoice.currency} ${invoice.amount}`
    const url = `https://wa.me/231775965219?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  const handleShareEmail = (invoice: any) => {
    const subject = `Invoice ${invoice.invoiceNumber} - AFRIVIA`
    const body = `Dear ${invoice.applicantName},\n\nYour invoice for ${invoice.programName} is ready.\n\nAmount: ${invoice.currency} ${invoice.amount}\nInvoice Number: ${invoice.invoiceNumber}\n\nRegards,\nAFRIVIA Finance Team`
    window.open(`mailto:${invoice.applicantEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`)
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
        <p className="text-muted-foreground">
          Generate and manage payment invoices
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Applicant</TableHead>
                <TableHead>Program</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                  <TableCell>{invoice.applicantName}</TableCell>
                  <TableCell>{invoice.programName}</TableCell>
                  <TableCell>
                    {invoice.currency} {invoice.amount}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusColors[invoice.status] as any}>
                      {invoice.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{invoice.issuedAt}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="icon" variant="ghost" onClick={() => handleDownload(invoice.id)}>
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleShareWhatsApp(invoice)}>
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleShareEmail(invoice)}>
                        <Mail className="h-4 w-4" />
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
