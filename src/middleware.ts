import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for public routes
  if (pathname.startsWith('/api/public') || pathname.startsWith('/apply')) {
    return NextResponse.next()
  }

  // Skip middleware for login pages
  if (pathname === '/api/auth/login' || pathname === '/admin/login' || pathname === '/admin/forgot' || pathname === '/admin/reset') {
    return NextResponse.next()
  }

  // Check for admin routes
  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    const session = request.cookies.get('session')

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // TODO: Validate session and check permissions
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*']
}
