"use client";

import NextLink from "next/link";
import { Link, useI18n } from "@/components/i18n";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { localize, unlocalize } from "@/lib/i18n";
import { ThemeToggle } from "./theme-toggle";
import { Logo } from "./logo";

export function SiteNav() {
  const { lang, t } = useI18n();
  const pathname = unlocalize(usePathname());
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/collection", label: t.nav.collection },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/artists", label: t.nav.artists },
    { href: "/membership", label: t.nav.membership },
    { href: "/about", label: t.nav.about },
  ];
  // Same page in the other language.
  const switchHref = localize(lang === "id" ? "en" : "id", pathname);
  const languageSwitch = (className: string) => (
    <NextLink
      href={switchHref}
      hrefLang={lang === "id" ? "en" : "id"}
      aria-label={t.nav.switchTo}
      onClick={() => setOpen(false)}
      className={className}
    >
      {t.nav.switchShort}
    </NextLink>
  );

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Fixed rather than sticky so page top offsets stay as they are; visually it is pinned to the top. */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-glass backdrop-blur-2xl">
        <nav
          aria-label={t.nav.main}
          className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between gap-6 px-4 md:px-8"
        >
          <Link href="/" className="text-[19px]" onClick={() => setOpen(false)}>
            <Logo />
          </Link>

          <ul className="ml-auto hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-4 py-2 text-sm transition-colors duration-500 ease-spring ${
                      active ? "bg-ink/[0.06] text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <ThemeToggle className="flex size-[34px] items-center justify-center rounded-lg text-muted ring-1 ring-line-strong transition-colors duration-500 ease-spring hover:text-ink" />
            {languageSwitch(
              "rounded-lg px-3 py-2 font-mono text-xs text-muted ring-1 ring-line-strong transition-colors duration-500 ease-spring hover:text-ink",
            )}
          </div>

          <Link
            href="/register"
            className="group hidden items-center gap-2 rounded-lg bg-ink py-1.5 pr-1.5 pl-4 text-sm font-medium text-bg transition-transform duration-500 ease-spring active:scale-[0.98] md:flex"
          >
            {t.nav.register}
            <span className="flex size-7 items-center justify-center rounded-md bg-bg/15 transition-transform duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-px">
              <ArrowUpRight size={14} weight="light" />
            </span>
          </Link>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((v) => !v)}
            className="relative flex size-10 items-center justify-center rounded-lg bg-ink/[0.06] md:hidden"
          >
            <span
              className={`absolute h-px w-4 bg-ink transition-transform duration-500 ease-spring ${
                open ? "rotate-45" : "-translate-y-[3px]"
              }`}
            />
            <span
              className={`absolute h-px w-4 bg-ink transition-transform duration-500 ease-spring ${
                open ? "-rotate-45" : "translate-y-[3px]"
              }`}
            />
          </button>
        </nav>
      </header>

      <div
        id="mobile-menu"
        inert={!open}
        className={`fixed inset-0 z-30 flex flex-col justify-end bg-bg/85 px-6 pb-12 backdrop-blur-3xl transition-opacity duration-500 ease-spring md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-2">
          {[...links, { href: "/register", label: t.nav.register }].map((l, i) => (
            <li key={l.href} className="overflow-hidden">
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${100 + i * 60}ms` : "0ms" }}
                className={`block text-5xl font-medium tracking-tighter transition-all duration-700 ease-spring ${
                  open ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"
                } ${l.href === "/register" ? "text-accent-text" : ""}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
