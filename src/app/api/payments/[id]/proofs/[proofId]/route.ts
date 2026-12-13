import { NextResponse } from 'next/server'
import { guarded } from '@/lib/api'
import { prisma } from '@/lib/prisma'
import { HttpError } from '@/lib/rbac'
import { getPrivate } from '@/lib/s3'
import { audit } from '@/lib/audit'

// Private proof files are streamed only to authorised finance staff. No public/predictable URL exists.
export const GET = guarded<{ id: string; proofId: string }>('finance.payments.view', async (req, { actor, params }) => {
  const proof = await prisma.paymentProof.findFirst({
    where: { id: params.proofId, paymentSubmissionId: params.id },
    include: { paymentSubmission: { select: { submission: { select: { programId: true } } } } },
  })
  if (!proof || !actor.canAccessProgram(proof.paymentSubmission.submission.programId)) throw new HttpError(404, 'File not found')
  const data = await getPrivate(proof.storageKey)
  await audit({ userId: actor.id, action: 'finance.proof.viewed', entityType: 'PaymentProof', entityId: proof.id, req })
  const download = req.nextUrl.searchParams.get('download') === '1'
  return new NextResponse(new Uint8Array(data), {
    headers: {
      'Content-Type': proof.mimeType,
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${proof.fileName.replace(/"/g, '')}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  })
})
