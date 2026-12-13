import { NextRequest, NextResponse } from 'next/server'
import { ZodError, type ZodType } from 'zod'
import { Prisma } from '@prisma/client'
import { HttpError, requirePermission, type Actor } from '@/lib/rbac'

type Ctx<P> = { actor: Actor; params: P }

/**
 * Wraps a route handler with authentication + permission enforcement and uniform
 * error handling. `perms` = any-of. Every admin route MUST go through this.
 */
export function guarded<P = Record<string, never>>(
  perms: string | string[],
  handler: (req: NextRequest, ctx: Ctx<P>) => Promise<Response | object>
) {
  return async (req: NextRequest, routeCtx: { params: Promise<P> }) => {
    try {
      const actor = await requirePermission(...(Array.isArray(perms) ? perms : [perms]))
      const params = (await routeCtx.params) ?? ({} as P)
      const out = await handler(req, { actor, params })
      return out instanceof Response ? out : NextResponse.json(out)
    } catch (e) {
      return errorResponse(e)
    }
  }
}

/** For public routes: same error handling, no auth. */
export function open<P = Record<string, never>>(
  handler: (req: NextRequest, ctx: { params: P }) => Promise<Response | object>
) {
  return async (req: NextRequest, routeCtx: { params: Promise<P> }) => {
    try {
      const params = (await routeCtx.params) ?? ({} as P)
      const out = await handler(req, { params })
      return out instanceof Response ? out : NextResponse.json(out)
    } catch (e) {
      return errorResponse(e)
    }
  }
}

export function errorResponse(e: unknown) {
  if (e instanceof HttpError) {
    return NextResponse.json({ error: e.message, details: e.details }, { status: e.status })
  }
  if (e instanceof ZodError) {
    return NextResponse.json(
      { error: 'Validation failed', details: e.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) },
      { status: 422 }
    )
  }
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'A record with that unique value already exists' }, { status: 409 })
    if (e.code === 'P2025') return NextResponse.json({ error: 'Record not found' }, { status: 404 })
    if (e.code === 'P2003') return NextResponse.json({ error: 'This record is referenced by other data and cannot be changed this way' }, { status: 409 })
  }
  console.error('Unhandled API error:', e)
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
}

export async function parseJson<T>(req: NextRequest, schema: ZodType<T>, maxBytes = 256_000): Promise<T> {
  const len = Number(req.headers.get('content-length') ?? 0)
  if (len > maxBytes) throw new HttpError(413, 'Request body too large')
  let body: unknown
  try {
    body = await req.json()
  } catch {
    throw new HttpError(400, 'Invalid JSON body')
  }
  return schema.parse(body)
}

export function clientIp(req: NextRequest) {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'
}

export { slugify } from '@/lib/slug'
