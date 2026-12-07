import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  distDir: process.env.E2E_PRODUCTION === '1' ? '.next-prod-smoke' : process.env.E2E === '1' ? '.next-e2e' : '.next',
  devIndicators: process.env.E2E === '1' ? false : undefined,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
