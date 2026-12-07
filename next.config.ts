import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // standalone: self-contained server for the Cloud Run image (Vercel ignores it).
  output: "standalone",
  // File tracing misses sharp's native libvips files, and Payload fails without them.
  outputFileTracingIncludes: { "/**": ["./node_modules/@img/**/*"] },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
