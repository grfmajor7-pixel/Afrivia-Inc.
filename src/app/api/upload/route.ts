import { NextRequest, NextResponse } from 'next/server'
import { uploadFileToS3 } from '@/lib/s3'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const category = formData.get('category') as string

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Generate unique key
    const timestamp = Date.now()
    const key = `${category}/${timestamp}-${file.name}`

    const url = await uploadFileToS3(key, buffer, file.type)

    return NextResponse.json({ url, key, name: file.name, size: file.size, type: file.type })
  } catch (error) {
    console.error('File upload error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
