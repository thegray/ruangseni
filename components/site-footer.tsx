"use client";

import { Link, useI18n } from "@/components/i18n";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-[1400px] gap-16 px-4 py-20 md:grid-cols-12 md:px-8">
        <div className="md:col-span-6">
          <p className="text-4xl text-ink md:text-6xl">
            <Logo />
          </p>
          <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-muted">{t.footer.tagline}</p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-sm md:col-span-6 md:grid-cols-3">
          <div className="flex flex-col gap-3">
            <p className="text-muted">{t.footer.see}</p>
            <Link href="/collection" className="hover:text-accent-text">{t.nav.collection}</Link>
            <Link href="/artists" className="hover:text-accent-text">{t.nav.artists}</Link>
            <Link href="/about" className="hover:text-accent-text">{t.nav.about}</Link>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-muted">{t.footer.join}</p>
            <Link href="/membership" className="hover:text-accent-text">{t.nav.membership}</Link>
            <Link href="/membership#legal" className="hover:text-accent-text">{t.footer.legal}</Link>
            <Link href="/membership#ip" className="hover:text-accent-text">{t.footer.rights}</Link>
            <Link href="/register" className="hover:text-accent-text">{t.nav.register}</Link>
          </div>
          <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
            <p className="text-muted">{t.footer.secretariat}</p>
            <a href="mailto:hello@ruang20.com" className="hover:text-accent-text">hello@ruang20.com</a>
            <p className="text-muted">Klaten, Indonesia</p>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-2 px-4 pb-10 text-xs text-muted md:flex-row md:px-8">
        <p>&copy; 2026 {t.footer.copyright}</p>
        <p>{t.footer.ownership}</p>
      </div>
    </footer>
  );
}
