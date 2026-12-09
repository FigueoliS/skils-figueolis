import 'server-only';
import { cookies } from 'next/headers';
import { jwtVerify, SignJWT } from 'jose';
import type { AdminUser } from '@{{SIGLA}}/shared';

const COOKIE_NAME = '{{SIGLA}}_admin_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const secret = new TextEncoder().encode(
  process.env.SESSION_SECRET ?? 'development-only-session-secret-change-me',
);

export interface Session {
  accessToken: string;
  refreshToken: string;
  user: AdminUser;
}

/**
 * API tokens live in a signed httpOnly cookie, never in localStorage.
 *
 * The browser bundle therefore never holds a bearer token, so an XSS on the
 * panel cannot exfiltrate API credentials. Every call to the API happens in a
 * Server Action or a Server Component.
 */
export async function createSession(session: Session): Promise<void> {
  const token = await new SignJWT({ ...session } as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secret);

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function getSession(): Promise<Session | null> {
  const cookie = cookies().get(COOKIE_NAME)?.value;
  if (!cookie) return null;

  try {
    const { payload } = await jwtVerify(cookie, secret);
    return payload as unknown as Session;
  } catch {
    // Expired or tampered with: treat as anonymous.
    return null;
  }
}

export function destroySession(): void {
  cookies().delete(COOKIE_NAME);
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
