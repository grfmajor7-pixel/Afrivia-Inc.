import { actor } from '@/lib/admin'
import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const denied = await deny()
  if (denied) return denied
  try {
    const media = await prisma.mediaAsset.findMany({
      orderBy: { uploadedAt: 'desc' }
    })

    return NextResponse.json({ media })
  } catch (error) {
    console.error('Media fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  try {
    const body = await request.json()
    const { name, fileName, originalName, url, type, mimeType, category, size, fileSize, } = body
    const uploadedBy = (await actor()).id

    const media = await prisma.mediaAsset.create({
      data: {
        fileName: fileName ?? name,
        originalName: originalName ?? name,
        mimeType: mimeType ?? type ?? 'application/octet-stream',
        fileSize: Number(fileSize ?? size ?? 0),
        url,
        category,
        uploadedBy
      }
    })

    return NextResponse.json({ media }, { status: 201 })
  } catch (error) {
    console.error('Media upload error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  const id = request.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  try {
    await prisma.mediaAsset.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Could not delete. The file may be in use.' }, { status: 409 })
  }
}
