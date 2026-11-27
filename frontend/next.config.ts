import type { NextConfig } from 'next';

// The WordPress site that still serves everything not yet migrated (pages, media, admin-ajax).
const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN ?? 'http://localhost:8080';

const nextConfig: NextConfig = {
  // Same URLs as WordPress: /ru/home/
  trailingSlash: true,
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      // Anything without a migrated route or a file in public/ is served by WordPress.
      fallback: [{ source: '/:path*', destination: `${LEGACY_ORIGIN}/:path*` }],
    };
  },
};

export default nextConfig;
