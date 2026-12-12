import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@manai/ai",
    "@manai/config",
    "@manai/db",
    "@manai/types",
    "@manai/validation",
  ],
};

export default nextConfig;
