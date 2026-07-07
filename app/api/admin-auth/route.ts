import { NextRequest, NextResponse } from 'next/server';

const ADMIN_ID = process.env.ADMIN_ID ?? 'admin';
const ADMIN_PW = process.env.ADMIN_PASSWORD ?? '';
const SESSION_TOKEN = 'ff-admin-ok';

export async function POST(req: NextRequest) {
  const { id, password } = await req.json();

  if (id === ADMIN_ID && password === ADMIN_PW) {
    const res = NextResponse.json({ success: true });
    res.cookies.set('admin_session', SESSION_TOKEN, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7일
      path: '/',
    });
    return res;
  }

  return NextResponse.json(
    { error: '아이디 또는 비밀번호가 올바르지 않습니다' },
    { status: 401 },
  );
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set('admin_session', '', { maxAge: 0, path: '/' });
  return res;
}
