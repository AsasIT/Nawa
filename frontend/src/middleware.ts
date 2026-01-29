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

    // Define public paths that don't require authentication
    // Note: We need to account for locales in the path e.g., /en/login, /ar/login
    const publicPages = ['/login', '/register', '/auth', '/verify'];

    // Check if the current path is a public page (ignoring locale prefix)
    const isPublicPage = publicPages.some(page =>
        pathname === page ||
        pathname.startsWith(`${page}/`) ||
        // Check for locale prefixed paths
        pathname.match(new RegExp(`^/(${['en', 'ar'].join('|')})${page}`)) ||
        pathname.match(new RegExp(`^/(${['en', 'ar'].join('|')})${page}/`))
    );

    // Check for token in cookies
    const token = request.cookies.get('token')?.value;

    // If user is NOT authenticated and trying to access a protected page
    if (!token && !isPublicPage) {
        // Redirect to login page
        // We generally want to preserve the locale if it exists, or default to system default
        const locale = request.nextUrl.pathname.split('/')[1];
        const targetLocale = ['en', 'ar'].includes(locale) ? locale : 'en';

        return NextResponse.redirect(new URL(`/${targetLocale}/login`, request.url));
    }

    // If user IS authenticated and trying to access login/register, redirect to dashboard
    if (token && isPublicPage) {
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
    matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
