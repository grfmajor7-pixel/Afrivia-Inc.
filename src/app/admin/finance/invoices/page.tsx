import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'

export default async function InvoicesPage() {
  if (await deny()) return <p className="p-6">You do not have permission to view invoices.</p>
  const invoices = await prisma.invoice.findMany({ orderBy: { issuedAt: 'desc' } })
  return (
    <div className="space-y-2 p-6">
      <h1 className="text-3xl font-bold">Invoices</h1>
      {invoices.length === 0 && <p>No invoices have been issued.</p>}
      {invoices.map(i => (
        <p key={i.id} className="flex flex-wrap justify-between gap-2 border-b py-2">
          <span>{i.invoiceNumber} · {i.applicantName} · {i.programName} · {i.totalAmount.toLocaleString()} {i.currency} · {i.status}</span>
          <a className="underline" href={`/api/invoices/${i.id}/pdf`} target="_blank">PDF</a>
        </p>
      ))}
    </div>
  )
}
