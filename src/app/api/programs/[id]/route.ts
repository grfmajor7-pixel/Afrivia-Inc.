import { actor, audit } from '@/lib/admin'
import { ensureForm } from '@/lib/ensure-form'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { deny } from '@/lib/guard'
import { programInput } from '@/lib/program-input'

type Ctx = { params: Promise<{ id: string }> }

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const denied = await deny('programs.edit')
  if (denied) return denied
  const data = programInput(await request.json())
  if (!data) return NextResponse.json({ error: 'Fill in every field' }, { status: 400 })
  try {
    const program = await prisma.program.update({ where: { id: (await params).id }, data })
    const me = await actor()
    await ensureForm(program, me.id)
    await audit(me.id, 'update', 'Program', program.id, { status: program.status })
    return NextResponse.json({ program })
  } catch {
    return NextResponse.json({ error: 'Could not save. Is the slug already used?' }, { status: 409 })
  }
}

export async function DELETE(_: NextRequest, { params }: Ctx) {
  const denied = await deny('programs.delete')
  if (denied) return denied
  try {
    const { id } = await params
    await prisma.program.delete({ where: { id } })
    await audit((await actor()).id, 'delete', 'Program', id, {})
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'This program has linked records. Archive it instead.' }, { status: 409 })
  }
}
