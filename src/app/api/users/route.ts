import bcrypt from 'bcryptjs'
import { actor, audit } from '@/lib/admin'
import { deny } from '@/lib/guard'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const denied = await deny('users.view')
  if (denied) return denied
  try {
    const users = await prisma.user.findMany({
      
      select: { id: true, email: true, firstName: true, lastName: true, phoneNumber: true, isActive: true, createdAt: true, roles: { include: { role: true } } },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Users fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const denied = await deny('users.create')
  if (denied) return denied
  const b = await request.json()
  if (!b.email || String(b.password ?? '').length < 8) return NextResponse.json({ error: 'Email and a password of 8 or more characters are required' }, { status: 400 })
  const me = await actor()
  if (b.roleIds?.length && !me.isSuper) return NextResponse.json({ error: 'Only a Super Administrator can assign roles' }, { status: 403 })
  try {
    const user = await prisma.user.create({
      data: {
        email: b.email, firstName: b.firstName, lastName: b.lastName, passwordHash: await bcrypt.hash(b.password, 10),
        roles: { create: (b.roleIds ?? []).map((roleId: string) => ({ roleId, assignedBy: me.id })) },
      },
    })
    await audit(me.id, 'create', 'User', user.id, { email: b.email, roleIds: b.roleIds })
    return NextResponse.json({ ok: true }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Could not create. Is the email already used?' }, { status: 409 })
  }
}
