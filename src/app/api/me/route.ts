import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const id = (await auth())?.user?.id
  const user = id ? await prisma.user.findUnique({ where: { id }, include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } } }) : null
  if (!user?.isActive) return NextResponse.json({ error: 'Please sign in' }, { status: 401 })
  const roles = user.roles.map(r => r.role).filter(r => r.isActive)
  return NextResponse.json({
    admin: roles.some(r => r.name === 'Super Administrator' || r.name === 'Administrator'),
    permissions: roles.flatMap(r => r.permissions.map(p => p.permission.identifier)),
  })
}
