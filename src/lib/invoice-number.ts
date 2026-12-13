import type { Prisma } from '@prisma/client'

/** Atomic sequential invoice numbers (INV-YYYY-000001). Must run inside the caller's transaction. */
export async function nextInvoiceNumber(tx: Prisma.TransactionClient) {
  const year = new Date().getFullYear()
  const rows = await tx.$queryRaw<{ value: number }[]>`
    INSERT INTO "Counter" ("key","value") VALUES (${'invoice-' + year}, 1)
    ON CONFLICT ("key") DO UPDATE SET "value" = "Counter"."value" + 1
    RETURNING "value"`
  return `INV-${year}-${String(rows[0].value).padStart(6, '0')}`
}
