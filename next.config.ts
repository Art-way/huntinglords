import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  output: "standalone",
  poweredByHeader: false,
  compress: true,
  images: {
    minimumCacheTTL: 604800,
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 1080, 1440, 1920],
    imageSizes: [256, 384],
  },
  experimental: {
    cpus: 1,
    serverActions: { bodySizeLimit: "8mb" },
  },
  async headers(){return[{source:"/:path*",headers:[{key:"X-Content-Type-Options",value:"nosniff"},{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},{key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},{key:"X-Frame-Options",value:"SAMEORIGIN"}]}]},
};

export default nextConfig;
