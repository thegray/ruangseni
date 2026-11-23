"use client";

import NextLink from "next/link";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { defaultLocale, dictionaries, localize, type Locale } from "@/lib/i18n";

const LocaleContext = createContext<Locale>(defaultLocale);

export function LocaleProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={lang}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const lang = useContext(LocaleContext);
  return { lang, t: dictionaries[lang] };
}

/** next/link that keeps the visitor in their current language. */
export function Link({ href, ...props }: ComponentProps<typeof NextLink> & { href: string }) {
  const { lang } = useI18n();
  return <NextLink href={localize(lang, href)} {...props} />;
}
