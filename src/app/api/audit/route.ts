import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const denied = await deny()
  if (denied) return denied
  try {
    const logs = await prisma.auditLog.findMany({
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 100
    })

    return NextResponse.json({ logs })
  } catch (error) {
    console.error('Audit logs fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny('superadmin-only')
  if (denied) return denied
  try {
    const body = await request.json()
    const { userId, action, entityType, entityId, category, severity, details } = body

    const log = await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        changes: JSON.stringify({ category, severity: severity || 'Info', details })
      }
    })

    return NextResponse.json({ log }, { status: 201 })
  } catch (error) {
    console.error('Audit log creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
