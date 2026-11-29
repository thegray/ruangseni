import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale } from "@/lib/i18n";

// "/en/..." is served as is; everything else is Indonesian, rewritten to "/id/..." internally.
// "/id/..." redirects to the unprefixed URL so each page has one address.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/en" || pathname.startsWith("/en/")) return;
  // Payload's admin panel and API are not localized.
  if (/^\/(admin|api)(\/|$)/.test(pathname)) return;

  const url = request.nextUrl.clone();
  if (pathname === `/${defaultLocale}` || pathname.startsWith(`/${defaultLocale}/`)) {
    url.pathname = pathname.slice(defaultLocale.length + 1) || "/";
    return NextResponse.redirect(url);
  }
  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip Next internals and any file with an extension (images, 3D models, favicon).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
