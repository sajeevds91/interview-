import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg", "nodemailer"],
  // Allows a 5 MB CV upload with the application.
  experimental: { serverActions: { bodySizeLimit: "7mb" } },
};

export default nextConfig;
