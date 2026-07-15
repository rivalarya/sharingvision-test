import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:4000";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/article/:path*",
        destination: `${BACKEND_URL}/article/:path*`,
      },
    ];
  },
};

export default nextConfig;