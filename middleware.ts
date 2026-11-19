import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing, isSupportedLocale, type AppLocale } from './i18n/routing';
import { jwtVerify } from 'jose';

const intlMiddleware = createIntlMiddleware(routing);

interface TokenPayload {
  sub: string;
  email: string;
  role: string;
}

function getJwtSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length === 0) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

async function verifyToken(token: string): Promise<TokenPayload | null> {
  const secret = getJwtSecret();
  if (!secret) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secret);
    if (
      typeof payload.sub === 'string' &&
      typeof payload.role === 'string'
    ) {
      return {
        sub: payload.sub,
        email: typeof payload.email === 'string' ? payload.email : '',
        role: payload.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function extractLocaleAndPath(pathname: string): {
  locale: AppLocale;
  pathWithoutLocale: string;
} {
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];

  if (isSupportedLocale(first)) {
    const rest = segments.slice(1).join('/');
    return {
      locale: first,
      pathWithoutLocale: rest ? `/${rest}` : '/',
    };
  }

  return {
    locale: routing.defaultLocale,
    pathWithoutLocale: pathname || '/',
  };
}

function isAuthOnlyRoute(path: string): boolean {
  return (
    path === '/profile' ||
    path.startsWith('/profile/') ||
    path === '/applications' ||
    /^\/resumes\/[^/]+$/.test(path)
  );
}

function isCandidateOnlyRoute(path: string): boolean {
  return (
    path === '/resumes/new' ||
    /^\/resumes\/[^/]+\/edit$/.test(path)
  );
}

function isEmployerOnlyRoute(path: string): boolean {
  return (
    path === '/candidates' ||
    path === '/my-vacancies' ||
    path === '/vacancies/create' ||
    /^\/vacancies\/[^/]+\/edit$/.test(path) ||
    /^\/vacancies\/[^/]+\/applications$/.test(path)
  );
}

export default async function middleware(request: NextRequest) {
  const { locale, pathWithoutLocale } = extractLocaleAndPath(
    request.nextUrl.pathname,
  );

  const rawToken = request.cookies.get('token')?.value ?? null;
  const payload = rawToken ? await verifyToken(rawToken) : null;
  const userRole = payload?.role ?? null;
  const isAuthenticated = payload !== null;

  const redirectTo = (targetPath: string) =>
    NextResponse.redirect(new URL(`/${locale}${targetPath}`, request.url));

  // Employer-only (or Admin) routes
  if (isEmployerOnlyRoute(pathWithoutLocale)) {
    if (!isAuthenticated) {
      return redirectTo('/login');
    }
    if (userRole !== 'EMPLOYER' && userRole !== 'ADMIN') {
      return redirectTo('/vacancies');
    }
  }

  // Candidate-only routes
  if (isCandidateOnlyRoute(pathWithoutLocale)) {
    if (!isAuthenticated) {
      return redirectTo('/login');
    }
    if (userRole !== 'CANDIDATE') {
      return redirectTo(userRole === 'EMPLOYER' ? '/candidates' : '/profile');
    }
  }

  // General authenticated routes
  if (isAuthOnlyRoute(pathWithoutLocale)) {
    if (!isAuthenticated) {
      return redirectTo('/login');
    }
  }

  // Redirect authenticated users away from login / register
  if (pathWithoutLocale === '/login' || pathWithoutLocale === '/register') {
    if (isAuthenticated && userRole) {
      return redirectTo(userRole === 'EMPLOYER' ? '/candidates' : '/vacancies');
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/',
    '/(en|ru|az|uk|ar|tr)/:path*',
    '/((?!api|_next|_vercel|.*\\..*).*)',
  ],
};
