import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  // Suppress hydration warnings from theme toggle
  reactStrictMode: true,
};

export default nextConfig;
