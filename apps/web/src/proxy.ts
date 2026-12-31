import { NextResponse, type NextRequest } from 'next/server'

import { getSignedInUser } from '@/server/users/session'

export const proxy = async (request: NextRequest) => {
  const user = await getSignedInUser(request.headers)

  if (user?.isSuperAdmin) return NextResponse.redirect(new URL('/admin/companies', request.url))
  if (user && request.nextUrl.pathname === '/login')
    return NextResponse.redirect(new URL('/home', request.url))
  return NextResponse.next()
}

export const config = { matcher: ['/login', '/home'] }
