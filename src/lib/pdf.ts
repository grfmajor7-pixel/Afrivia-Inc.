import PDFDocument from 'pdfkit'

export async function generateInvoicePDF(invoice: any) {
  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 })
      const chunks: Buffer[] = []

      doc.on('data', (chunk) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))

      // Header
      doc.fontSize(20).text('AFRIVIA INC.', { align: 'center' })
      doc.fontSize(10).text('Building Beyond Boundaries. Creating Opportunities.', { align: 'center' })
      doc.moveDown()

      // Invoice Title
      doc.fontSize(16).text('INVOICE', { align: 'right' })
      doc.fontSize(10).text(`Invoice #: ${invoice.invoiceNumber}`, { align: 'right' })
      doc.text(`Date: ${new Date().toLocaleDateString()}`, { align: 'right' })
      doc.moveDown()

      // Line
      doc.moveTo(50, 200).lineTo(545, 200).stroke()
      doc.moveDown()

      // Bill To
      doc.fontSize(12).text('Bill To:')
      doc.fontSize(10).text(invoice.applicantName)
      doc.text(invoice.applicantEmail)
      doc.moveDown()

      // Description
      doc.fontSize(12).text('Description:')
      doc.fontSize(10).text(invoice.description || 'Program Registration Fee')
      doc.moveDown()

      // Amount
      doc.fontSize(12).text(`Amount: ${invoice.currency} ${invoice.totalAmount}`, { align: 'right' })
      doc.moveDown()

      // Footer
      doc.moveTo(50, 700).lineTo(545, 700).stroke()
      doc.fontSize(8).text('Thank you for your payment!', { align: 'center' })
      doc.text('AFRIVIA INC. - Building Beyond Boundaries', { align: 'center' })

      doc.end()
    } catch (error) {
      reject(error)
    }
  })
}
