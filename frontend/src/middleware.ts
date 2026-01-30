import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const intlMiddleware = createMiddleware({
    // A list of all locales that are supported
    locales: ['en', 'ar'],

    // Used when no locale matches
    defaultLocale: 'en',
    localePrefix: 'as-needed'
});

export default function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    console.log(`[Middleware] Checking path: ${pathname}`);

    // Define public paths that don't require authentication
    // Note: We need to account for locales in the path e.g., /en/login, /ar/login
    const publicPages = ['/login', '/register', '/auth', '/verify', '/privacypolicy'];
    const guestOnlyPages = ['/login', '/register', '/auth', '/verify'];

    // Check if the current path is a public page (ignoring locale prefix)
    const isPublicPage = publicPages.some(page =>
        pathname === page ||
        pathname.startsWith(`${page}/`) ||
        // Check for locale prefixed paths
        pathname.match(new RegExp(`^/(${['en', 'ar'].join('|')})${page}`)) ||
        pathname.match(new RegExp(`^/(${['en', 'ar'].join('|')})${page}/`))
    );

    const isGuestOnlyPage = guestOnlyPages.some(page =>
        pathname === page ||
        pathname.startsWith(`${page}/`) ||
        pathname.match(new RegExp(`^/(${['en', 'ar'].join('|')})${page}`)) ||
        pathname.match(new RegExp(`^/(${['en', 'ar'].join('|')})${page}/`))
    );

    // Check for refresh_token in cookies (HttpOnly, set by backend)
    const token = request.cookies.get('refresh_token')?.value;
    console.log(`[Middleware] Token found: ${!!token}`);

    // If user is NOT authenticated and trying to access a protected page
    if (!token && !isPublicPage) {
        console.log('[Middleware] Redirecting to login...');
        // Redirect to login page
        const locale = request.nextUrl.pathname.split('/')[1];
        const targetLocale = ['en', 'ar'].includes(locale) ? locale : 'en';
        return NextResponse.redirect(new URL(`/${targetLocale}/login`, request.url));
    }

    // If user IS authenticated and trying to access login/register, redirect to dashboard
    // BUT allow them to see Privacy Policy
    if (token && isGuestOnlyPage) {
        const locale = request.nextUrl.pathname.split('/')[1];
        const targetLocale = ['en', 'ar'].includes(locale) ? locale : 'en';
        return NextResponse.redirect(new URL(`/${targetLocale}/dashboard`, request.url));
    }

    return intlMiddleware(request);
}

export const config = {
    // Match only internationalized pathnames
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next` or `/_vercel`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    // - … the Privacy Policy page (served as static HTML)
    matcher: ['/((?!api|_next|_vercel|privacypolicy|.*\\..*).*)']
};
