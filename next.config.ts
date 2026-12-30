import { withSentryConfig } from '@sentry/nextjs/config';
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

// With SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT set, each build uploads its
// source maps, so errors show the original code. The maps are not published on the site.
export default withSentryConfig(nextConfig, {
  silent: !process.env.CI,
  telemetry: false,
  routeManifestInjection: false,
  bundleSizeOptimizations: { excludeTracing: true },
});
