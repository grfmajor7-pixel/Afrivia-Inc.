import { NextResponse } from 'next/server'
import { guarded } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { getPrivate } from '@/lib/s3'
import { audit } from '@/lib/audit'

// Applicant documents are private; they are only streamed to staff who can view that application.
export const GET = guarded<{ id: string; docId: string }>('applications.view', async (req, { actor, params }) => {
  const doc = await prisma.applicationDocument.findFirst({ where: { id: params.docId, submissionId: params.id }, include: { submission: { select: { programId: true, assignedTo: true } } } })
  if (!doc || !actor.canAccessApplication(doc.submission)) throw new HttpError(404, 'File not found')
  const data = await getPrivate(doc.fileUrl)
  await audit({ userId: actor.id, action: 'application.document_viewed', entityType: 'ApplicationDocument', entityId: doc.id, req })
  return new NextResponse(new Uint8Array(data), {
    headers: { 'Content-Type': doc.mimeType, 'Content-Disposition': `${req.nextUrl.searchParams.get('download') === '1' ? 'attachment' : 'inline'}; filename="${doc.fileName.replace(/"/g, '')}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" },
  })
})
