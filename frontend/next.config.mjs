
const backendUrl = (process.env.BACKEND_URL || '').trim().replace(/\/+$/, '');

const apiBase = backendUrl
  ? '/api-proxy'
  : (process.env.NEXT_PUBLIC_API_URL || 'https://doctor-tracker-backend-navy.vercel.app/api').replace(/\/+$/, '');

const nextConfig = {
  env: {
    NEXT_PUBLIC_API_BASE: apiBase,
  },
  async rewrites() {
    if (!backendUrl) return [];
    return [
      {
        source: '/api-proxy/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
