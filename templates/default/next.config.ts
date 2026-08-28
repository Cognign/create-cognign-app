import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable Partial Pre-Rendering (PPR)
  // This caches static components while streaming dynamic ones
  cacheComponents: true,
  
  experimental: {
    // Enable the React Compiler for automatic memoization
    reactCompiler: true,
  },
  
  // Security headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
