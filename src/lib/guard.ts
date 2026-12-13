import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Returns an error response, or null when allowed. Reads the DB so revoked access applies at once.
export async function deny(permission?: string) {
  const id = (await auth())?.user?.id
  const user = id ? await prisma.user.findUnique({ where: { id }, include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } } }) : null
  if (!user?.isActive) return NextResponse.json({ error: 'Please sign in' }, { status: 401 })
  const roles = user.roles.map(r => r.role).filter(r => r.isActive)
  const ok = roles.some(r => r.name === 'Super Administrator' || (permission ? r.permissions.some(p => p.permission.identifier === permission) : r.name === 'Administrator'))
  return ok ? null : NextResponse.json({ error: 'You do not have permission' }, { status: 403 })
}
