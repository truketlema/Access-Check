import type { NextConfig } from 'next';

const appHost = (() => {
  try {
    return process.env.APP_URL ? new URL(process.env.APP_URL).hostname : null;
  } catch {
    return null;
  }
})();

const allowedDevOrigins = [
  'ais-dev-fdekxaqdu7gf6anfjkt3pv-1063695522663.europe-west2.run.app',
  'ais-pre-fdekxaqdu7gf6anfjkt3pv-1063695522663.europe-west2.run.app',
  '*.europe-west2.run.app',
  '*.run.app',
  'localhost',
  '127.0.0.1',
  ...(appHost ? [appHost] : []),
];

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  allowedDevOrigins,
};

export default nextConfig;
