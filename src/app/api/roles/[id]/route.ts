import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'
import { actor, audit } from '@/lib/admin'

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await deny('superadmin-only')
  if (denied) return denied
  const { id } = await params
  const { permissionIds } = await request.json()
  if (!Array.isArray(permissionIds)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  await prisma.role.update({ where: { id }, data: { permissions: { deleteMany: {}, create: permissionIds.map((permissionId: string) => ({ permissionId })) } } })
  await audit((await actor()).id, 'update permissions', 'Role', id, { permissionIds })
  return NextResponse.json({ ok: true })
}
