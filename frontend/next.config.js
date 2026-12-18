/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  async rewrites() {
    return [
      {
        source: "/api/v1/inventory/:path*",
        destination: `${process.env.BACKEND_URL || "http://127.0.0.1:8000"}/api/v1/inventory/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
