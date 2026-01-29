import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                destination: 'http://127.0.0.1:8000/:path*',
            },
            {
                source: '/privacypolicy',
                destination: '/privacypolicy.html',
            }
        ];
    },
};

export default withNextIntl(nextConfig);
