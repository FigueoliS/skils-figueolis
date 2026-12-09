import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { CURRENT_PATH_HEADER } from '@/lib/next-path';

const PUBLIC_ROUTES = ['/', '/login', '/forgot-password', '/reset-password'];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get('ic_admin_session')?.value;

  // Sem login numa página protegida (por exemplo o link de um e-mail):
  // vai para o login e volta para a mesma página depois.
  if (!token && !PUBLIC_ROUTES.includes(pathname)) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(login);
  }

  // Os server components usam isto para montar o mesmo "volte para cá"
  // quando o cookie existe mas a sessão da API já venceu.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(CURRENT_PATH_HEADER, `${pathname}${search}`);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ['/((?!_next|.*\\..*).*)'],
};
