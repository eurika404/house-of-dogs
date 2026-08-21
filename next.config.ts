import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev servers may be reached from localhost or the machine's LAN IP.
  allowedDevOrigins: ["localhost", "127.0.0.1", "192.168.235.1"],
  compress: true,
  reactStrictMode: true,
  experimental: {
    serverActions: {
      // Allow logo/favicon uploads (base64 inflates ~33% over the 1MB file limit)
      bodySizeLimit: "5mb",
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
