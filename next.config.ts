import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Public R2 bucket (artworks and portraits uploaded in /admin).
    remotePatterns: process.env.R2_PUBLIC_URL ? [new URL("/**", process.env.R2_PUBLIC_URL)] : [],
  },
  experimental: {
    serverActions: {
      // Registration accepts up to 5 photos of 4 MB each, plus form fields.
      bodySizeLimit: "22mb",
    },
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
