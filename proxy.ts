// const { auth } = NextAuth(authConfig);
import { auth } from '@/auth';
import {
  DEFAULT_LOGIN_REDIRECT,
  apiAuthPrefix,
  uiAuthPrefix,
  publicRoutes,
} from '@/routes';
import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';

const SWAGGER_BEARER_SALT = 'swagger-bearer';
const API_TOKEN_COOKIE_NAME = 'api_access_token';

const setCorsHeaders = (req: Request, res: Response): Response => {
  const origin = 'http://localhost:5051';
  const requestedHeaders = req.headers.get('access-control-request-headers');

  res.headers.set('Access-Control-Allow-Origin', origin);
  res.headers.set('Vary', 'Origin');
  res.headers.set(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  );
  res.headers.set(
    'Access-Control-Allow-Headers',
    requestedHeaders ?? 'Content-Type, Authorization',
  );

  return res;
};

export default auth(async (req): Promise<void | Response> => {
  const { nextUrl } = req;

  if (req.method === 'OPTIONS') {
    return setCorsHeaders(req, new NextResponse(null, { status: 204 }));
  }

  const isApiAuthRoute = nextUrl.pathname.startsWith(apiAuthPrefix);
  const isApiRoute = nextUrl.pathname.startsWith('/api');
  const isUiAuthRoute = nextUrl.pathname.startsWith(uiAuthPrefix);
  const isPublicRoute = publicRoutes.includes(nextUrl.pathname);
  const bearerToken = isApiRoute
    ? await getToken({
        req,
        secret: process.env.AUTH_SECRET,
        salt: SWAGGER_BEARER_SALT,
      })
    : null;
  const cookieToken = isApiRoute
    ? await getToken({
        req,
        secret: process.env.AUTH_SECRET,
        salt: SWAGGER_BEARER_SALT,
        cookieName: API_TOKEN_COOKIE_NAME,
      })
    : null;
  const isLoggedIn = !!req.auth || !!bearerToken || !!cookieToken;

  if (isApiAuthRoute) return setCorsHeaders(req, NextResponse.next());

  if (isApiRoute && !isPublicRoute && !isLoggedIn) {
    return setCorsHeaders(
      req,
      NextResponse.json(
        { error: "Your token has expired or you aren't logged in!" },
        { status: 401 },
      ),
    );
  }

  if (isUiAuthRoute) {
    if (isLoggedIn)
      return setCorsHeaders(
        req,
        NextResponse.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl)),
      );
    return setCorsHeaders(req, NextResponse.next());
  }

  if (!isLoggedIn && !isPublicRoute) {
    // let callbackUrl = nextUrl.pathname;
    // if (nextUrl.search) {
    //   callbackUrl += nextUrl.search;
    // }

    // const encodedCallbackUrl = encodeURIComponent(callbackUrl);

    // return Response.redirect(new URL(`/auth/login?callbackUrl=${encodedCallbackUrl}`, nextUrl));
    return setCorsHeaders(
      req,
      NextResponse.redirect(new URL('/auth/login', nextUrl)),
    );
  }

  return setCorsHeaders(req, NextResponse.next());
});

// Optionally, don't invoke Proxy on some paths
export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
};
