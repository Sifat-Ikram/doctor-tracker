/** @type {import('next').NextConfig} */

// When BACKEND_URL is set (for example on Vercel), the frontend calls the backend
// through a same-origin rewrite (/api-proxy/*). The login cookie then stays first-party.
const backendUrl = (process.env.BACKEND_URL || '').trim().replace(/\/+$/, '');

const apiBase = backendUrl
  ? '/api-proxy'
  : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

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
