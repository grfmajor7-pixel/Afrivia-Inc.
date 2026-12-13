import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'
import { actor, audit } from '@/lib/admin'

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await deny('users.edit')
  if (denied) return denied
  const fail = (error: string, status = 400) => NextResponse.json({ error }, { status })
  const { id } = await params
  const b = await request.json()
  const me = await actor()
  const target = await prisma.user.findUnique({ where: { id }, include: { roles: { include: { role: true } } } })
  if (!target) return fail('User not found', 404)
  if (!me.isSuper && target.roles.some(r => r.role.name === 'Super Administrator')) return fail('Only a Super Administrator can edit this account', 403)
  // Roles, sign-in email and password give control of an account
  if (!me.isSuper && (b.roleIds || b.password || b.email !== target.email)) return fail('Only a Super Administrator can change roles, email or password', 403)
  if (id === me.id && (b.isActive === false || b.roleIds)) return fail('You cannot deactivate yourself or change your own roles')
  if (b.password && String(b.password).length < 8) return fail('Password needs at least 8 characters')
  try {
    await prisma.user.update({
      where: { id },
      data: {
        email: b.email, firstName: b.firstName, lastName: b.lastName,
        isActive: typeof b.isActive === 'boolean' ? b.isActive : undefined,
        passwordHash: b.password ? await bcrypt.hash(b.password, 10) : undefined,
        roles: b.roleIds ? { deleteMany: {}, create: b.roleIds.map((roleId: string) => ({ roleId, assignedBy: me.id })) } : undefined,
      },
    })
    await audit(me.id, 'update', 'User', id, { email: b.email, isActive: b.isActive, roleIds: b.roleIds })
    return NextResponse.json({ ok: true })
  } catch {
    return fail('Could not save. Is the email already used?', 409)
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await deny('superadmin-only')
  if (denied) return denied
  const { id } = await params
  const me = await actor()
  if (id === me.id) return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 400 })
  try {
    await prisma.$transaction([prisma.userRole.deleteMany({ where: { userId: id } }), prisma.user.delete({ where: { id } })])
    await audit(me.id, 'delete', 'User', id, {})
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'This user has linked records. Deactivate the account instead.' }, { status: 409 })
  }
}
