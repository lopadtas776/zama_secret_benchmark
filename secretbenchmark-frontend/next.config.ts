import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // Note: headers() is not supported with static export
  // FHEVM requires COOP/COEP headers, but they must be set at the server/CDN level
};

export default nextConfig;

