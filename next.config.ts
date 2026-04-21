import type { NextConfig } from 'next';

const config: NextConfig = {
  // Enable server actions
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000'],
    },
  },
};

export default config;
