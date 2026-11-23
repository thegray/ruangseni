"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useI18n } from "./i18n";

/** Flips data-theme on <html> and remembers the choice. Icons swap via CSS, so server and client markup match. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const toggle = () => {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private mode or blocked storage: the theme still changes for this visit.
    }
  };
  return (
    <button type="button" onClick={toggle} aria-label={t.nav.toggleTheme} title={t.nav.toggleTheme} className={className}>
      <Moon size={16} weight="light" className="dark:hidden" />
      <Sun size={16} weight="light" className="hidden dark:block" />
    </button>
  );
}
