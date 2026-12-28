import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  // My Kit was merged into My Progress.
  redirects: async () => [{ source: '/my-kit', destination: '/progress#saved', permanent: false }],
};

export default nextConfig;
