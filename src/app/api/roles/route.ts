import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const denied = await deny('users.view')
  if (denied) return denied
  try {
    const roles = await prisma.role.findMany({
      include: {
        permissions: {
          include: {
            permission: true
          }
        },
        _count: {
          select: { users: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ roles })
  } catch (error) {
    console.error('Roles fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny('superadmin-only')
  if (denied) return denied
  try {
    const body = await request.json()
    const { name, description, permissionIds } = body

    const role = await prisma.role.create({
      data: {
        name,
        description,
        permissions: permissionIds
          ? {
              create: permissionIds.map((permissionId: string) => ({
                permissionId
              }))
            }
          : undefined
      }
    })

    return NextResponse.json({ role }, { status: 201 })
  } catch (error) {
    console.error('Role creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
