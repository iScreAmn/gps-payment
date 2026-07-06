import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Fail the production build on type errors instead of hiding them.
  typescript: {
    ignoreBuildErrors: false,
  },
  // Emit modern, well-cached responses and safer headers by default.
  poweredByHeader: false,
  reactStrictMode: true,
  // Image optimization: whitelist remote sources here as they are needed.
  images: {
    remotePatterns: [],
  },
  // Type-safe route helpers (`typedRoutes`) are enabled by default in Next 16.
};

export default nextConfig;
