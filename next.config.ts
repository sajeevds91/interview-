import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg", "nodemailer"],
  // CV uploads (max 3 MB) are sent with the application.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
};

export default nextConfig;
