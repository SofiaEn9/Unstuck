import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  // The Content Security Policy is set in proxy.ts, because it changes on every request.
  headers: async () => [{
    source: '/:path*',
    headers: [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ],
  }],
  // My Kit was merged into My Progress.
  redirects: async () => [{ source: '/my-kit', destination: '/progress#saved', permanent: false }],
};

export default nextConfig;
