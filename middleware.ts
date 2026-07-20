import { updateSession } from '@/lib/supabase/proxy'
import { type NextRequest, NextResponse } from 'next/server'

export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request)
  
  const path = request.nextUrl.pathname
  
  // Protected routes - require authentication
  const protectedRoutes = ['/dashboard', '/settings']
  const isProtectedRoute = protectedRoutes.some(route => path.startsWith(route))
  
  const isAuthenticated = !!user
  
  // Redirect unauthenticated users trying to access protected routes to login
  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }
  
  // Redirect authenticated users trying to access login to dashboard
  if (path === '/auth/login' && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }
  
  // Redirect root path to dashboard if authenticated, login if not
  if (path === '/' && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }
  
  return response
}
