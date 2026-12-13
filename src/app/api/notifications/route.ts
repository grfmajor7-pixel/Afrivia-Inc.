import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const denied = await deny()
  if (denied) return denied
  try {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50
    })

    return NextResponse.json({ notifications })
  } catch (error) {
    console.error('Notifications fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny()
  if (denied) return denied
  try {
    const body = await request.json()
    const { userId, recipientId, type, title, message, link } = body

    const notification = await prisma.notification.create({
      data: {
        userId: userId ?? recipientId,
        type,
        title,
        message,
        link,
        isRead: false
      }
    })

    return NextResponse.json({ notification }, { status: 201 })
  } catch (error) {
    console.error('Notification creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
