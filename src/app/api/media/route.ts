import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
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
  try {
    const body = await request.json()
    const { name, fileName, originalName, url, type, mimeType, category, size, fileSize, uploadedBy } = body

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
