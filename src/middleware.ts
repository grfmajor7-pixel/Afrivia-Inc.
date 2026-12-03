import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for public routes
  if (pathname.startsWith('/api/public') || pathname.startsWith('/apply')) {
    return NextResponse.next()
  }

  // Skip middleware for NextAuth and login pages
  if (pathname.startsWith('/api/auth') || pathname === '/admin/login' || pathname === '/admin/forgot' || pathname === '/admin/reset') {
    return NextResponse.next()
  }

  // Check for admin routes
  if (pathname.startsWith('/admin')) {
    const session = await auth()
    
    if (!session) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
  }

  // For API routes, we'll check auth at the route level
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*']
}
