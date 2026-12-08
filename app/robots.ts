import type { MetadataRoute } from "next";

// Vercel hosts only dev now (VERCEL is set on its builds): keep every crawler out. Prod on Cloud Run stays open.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", ...(process.env.VERCEL ? { disallow: "/" } : { allow: "/" }) } };
}
