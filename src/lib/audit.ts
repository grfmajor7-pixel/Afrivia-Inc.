import type { NextRequest } from 'next/server'
import type { Prisma, PrismaClient } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { clientIp } from '@/lib/api'

type Db = PrismaClient | Prisma.TransactionClient

/** Append-only audit record. Pass `tx` to write inside the same DB transaction as the change. */
export async function audit(
  entry: { userId?: string | null; action: string; entityType: string; entityId?: string | null; changes?: unknown; req?: NextRequest },
  tx: Db = prisma
) {
  await tx.auditLog.create({
    data: {
      userId: entry.userId ?? null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      changes: entry.changes === undefined ? null : JSON.stringify(entry.changes),
      ipAddress: entry.req ? clientIp(entry.req) : null,
      userAgent: entry.req?.headers.get('user-agent')?.slice(0, 300) ?? null,
    },
  })
}
