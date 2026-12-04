import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  distDir: process.env.E2E === '1' ? '.next-e2e' : '.next',
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
