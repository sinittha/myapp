import { NextResponse } from 'next/server'
import { decrypt } from '@/lib/session'

const protectedRoutes = ['/dashboard']
const authRoutes = ['/'] // หน้า login

export async function updateSession(request) {
  const path = request.nextUrl.pathname
  const token = request.cookies.get('session')?.value
  const session = await decrypt(token)

  const isProtected = protectedRoutes.some((r) => path.startsWith(r))
  const isAuthPage = authRoutes.includes(path)

  // ยังไม่ login แต่จะเข้าหน้าที่ต้อง login ก่อน → ส่งกลับหน้า login
  if (isProtected && !session) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // login แล้วแต่เปิดหน้า login → ส่งไป dashboard
  if (isAuthPage && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next({ request })
}