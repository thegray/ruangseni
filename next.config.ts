import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Registration accepts up to 5 photos of 4 MB each, plus form fields.
      bodySizeLimit: "22mb",
    },
  },
};

export default nextConfig;
