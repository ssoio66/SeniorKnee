import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow live updates when this local development server is viewed on the same network.
  allowedDevOrigins: ["192.168.10.111"],
};

export default nextConfig;
