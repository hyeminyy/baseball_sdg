import { NextRequest, NextResponse } from 'next/server';

const SESSION_TOKEN = 'ff-admin-ok';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 로그인·인증 API는 통과
  if (pathname === '/admin/login' || pathname.startsWith('/api/admin-auth')) {
    return NextResponse.next();
  }

  // /admin/* 는 쿠키 확인
  if (pathname.startsWith('/admin')) {
    const token = req.cookies.get('admin_session')?.value;
    if (token !== SESSION_TOKEN) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
