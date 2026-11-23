import { en } from "./dictionaries/en";
import { id } from "./dictionaries/id";

// Indonesian is the default and lives at "/"; English lives under "/en".
export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "id";

// shortcut: both dictionaries ship to client components too (a few KB); split per locale if they grow large.
export const dictionaries = { id, en };
export type Dictionary = typeof en;

export const hasLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** Prefix an internal path for the given locale: ("en", "/about") -> "/en/about", ("id", "/about") -> "/about". */
export function localize(lang: Locale, href: string) {
  if (lang === defaultLocale || !href.startsWith("/")) return href;
  return href === "/" ? `/${lang}` : `/${lang}${href}`;
}

/** Strip the locale prefix from a visible pathname: "/en/about" -> "/about". */
export function unlocalize(pathname: string) {
  const m = pathname.match(/^\/(en|id)(?=\/|$)/);
  return m ? pathname.slice(m[0].length) || "/" : pathname;
}
