"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import type { Discipline, SizeClass, Work } from "@/lib/data";
import { ArtworkCard } from "./ui";
import { useI18n } from "./i18n";

const sizeFilters: ("All" | SizeClass)[] = ["All", "Small", "Medium", "Large"];

export function CollectionGrid({
  works,
  sizeOf,
  artistNames,
  categories,
  initialSize = "All",
  initialCategory = "All",
}: {
  works: Work[];
  sizeOf: Record<string, SizeClass | undefined>;
  artistNames: Record<string, string>;
  categories: Discipline[];
  initialSize?: "All" | SizeClass;
  initialCategory?: "All" | Discipline;
}) {
  const [size, setSize] = useState<(typeof sizeFilters)[number]>(initialSize);
  const [category, setCategory] = useState<"All" | Discipline>(initialCategory);
  const [query, setQuery] = useState("");
  const reduce = useReducedMotion();
  const { t } = useI18n();
  const c = t.collection;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return works.filter((w) => {
      if (size !== "All" && sizeOf[w.slug] !== size) return false;
      if (category !== "All" && w.category !== category) return false;
      if (!q) return true;
      return [w.title, w.originalTitle ?? "", artistNames[w.artist], w.medium].join(" ").toLowerCase().includes(q);
    });
  }, [works, size, category, query, sizeOf, artistNames]);

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3">
        <div role="radiogroup" aria-label={c.byCategory} className="flex flex-wrap gap-2">
          {(["All", ...categories] as const).map((cat) => (
            <button
              key={cat}
              role="radio"
              aria-checked={category === cat}
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-4 py-2 text-sm transition-all duration-500 ease-spring active:scale-[0.98] ${
                category === cat ? "bg-ink text-bg" : "text-ink-2 ring-1 ring-line-strong hover:bg-ink/[0.04]"
              }`}
            >
              {cat === "All" ? c.allCategories : t.categories[cat]}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label={c.bySize} className="flex flex-wrap gap-2">
          {sizeFilters.map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={size === s}
              onClick={() => setSize(s)}
              className={`rounded-lg px-4 py-2 text-sm transition-all duration-500 ease-spring active:scale-[0.98] ${
                size === s ? "bg-ink text-bg" : "text-ink-2 ring-1 ring-line-strong hover:bg-ink/[0.04]"
              }`}
            >
              {s === "All" ? c.allSizes : t.sizes[s]}
            </button>
          ))}
        </div>
        </div>
        <label className="relative block md:w-80">
          <span className="sr-only">{c.search}</span>
          <MagnifyingGlass
            size={18}
            weight="light"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            className="w-full rounded-xl bg-surface py-2.5 pr-4 pl-11 text-sm ring-1 ring-line-strong outline-none placeholder:text-muted focus:ring-accent"
          />
        </label>
      </div>

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {t.common.works(filtered.length)}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-10 flex min-h-[40dvh] flex-col items-center justify-center gap-4 text-center">
          <p className="text-lg font-medium">{c.empty}</p>
          <button
            onClick={() => {
              setSize("All");
              setCategory("All");
              setQuery("");
            }}
            className="rounded-xl px-5 py-2 text-sm ring-1 ring-line-strong hover:bg-ink/[0.04]"
          >
            {c.clear}
          </button>
        </div>
      ) : (
        <motion.ul layout={!reduce} className="mt-8 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((w) => (
              <motion.li
                key={w.slug}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <ArtworkCard work={w} artistName={artistNames[w.artist]} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </>
  );
}
