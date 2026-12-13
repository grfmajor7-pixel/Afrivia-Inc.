import { NextRequest, NextResponse } from 'next/server'
import { getFileFromS3 } from '@/lib/s3'
import { deny } from '@/lib/guard'

// Serves files from private storage. Only media/ is public.
export async function GET(_: NextRequest, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join('/')
  if (!key.startsWith('media/')) {
    const denied = await deny()
    if (denied) return denied
  }
  try {
    const bytes = await (await getFileFromS3(key) as any).transformToByteArray()
    const ext = key.split('.').pop()!.toLowerCase()
    const type = ({ png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', pdf: 'application/pdf' } as Record<string, string>)[ext] ?? 'application/octet-stream'
    return new NextResponse(bytes, { headers: { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' } })
  } catch {
    return NextResponse.json({ error: 'File not found' }, { status: 404 })
  }
}
