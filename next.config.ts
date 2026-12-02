import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Development-only: let the hosted preview (https://<port>-<sandbox>.e2b.app)
  // load dev assets. Next.js blocks cross-origin requests to /_next/* by default.
  allowedDevOrigins: ["*.e2b.app"],
};

export default nextConfig;
