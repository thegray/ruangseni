"use client";

import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import type { Artist, Work } from "@/lib/data";
import { formatSize } from "@/lib/data";
import { Link, useI18n } from "./i18n";

/** An uploaded image, straight from R2. The browser picks a copy from srcSet that fits the width given in sizes. */
export function MediaImage({
  src,
  srcSet,
  sizes,
  alt,
  priority = false,
  fill = false,
  className = "",
  ...props
}: ComponentProps<"img"> & { alt: string; priority?: boolean; fill?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the copies are already resized; next/image would send them through Vercel
    <img
      {...props}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      sizes={sizes}
      srcSet={srcSet || undefined}
      src={src}
      alt={alt}
      className={`${fill ? "absolute inset-0 size-full " : ""}${className}`}
    />
  );
}

/** Pill CTA with the nested trailing icon. */
export function PillLink({
  href,
  children,
  variant = "solid",
}: {
  href: string;
  children: ReactNode;
  variant?: "solid" | "accent" | "ghost";
}) {
  const styles = {
    solid: "bg-ink text-bg",
    accent: "bg-accent text-accent-ink",
    ghost: "bg-transparent text-ink ring-1 ring-line-strong hover:bg-ink/[0.04]",
  }[variant];
  const iconBg = variant === "ghost" ? "bg-ink/[0.06]" : "bg-white/15";
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 rounded-xl py-2 pr-2 pl-6 text-[15px] font-medium whitespace-nowrap transition-all duration-500 ease-spring active:scale-[0.98] ${styles}`}
    >
      {children}
      <span
        className={`flex size-9 items-center justify-center rounded-lg transition-transform duration-500 ease-spring group-hover:translate-x-1 group-hover:-translate-y-px group-hover:scale-105 ${iconBg}`}
      >
        <ArrowUpRight size={16} weight="light" />
      </span>
    </Link>
  );
}

/** Outer shell + inner core ("double bezel") container for panels. */
export function Bezel({
  children,
  className = "",
  core = "",
}: {
  children: ReactNode;
  className?: string;
  core?: string;
}) {
  return (
    <div className={`rounded-[1.75rem] bg-ink/[0.03] p-1.5 ring-1 ring-line ${className}`}>
      <div
        className={`h-full rounded-[calc(1.75rem-0.375rem)] bg-surface shadow-[inset_0_1px_1px_rgb(255_255_255/0.12)] ${core}`}
      >
        {children}
      </div>
    </div>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1400px] px-4 md:px-8 ${className}`}>{children}</div>;
}

/** An artwork as a sharp-edged plate with a caption beneath. */
export function ArtworkCard({
  work,
  artistName,
  sizes = "(min-width: 768px) 33vw, 100vw",
  priority = false,
}: {
  work: Work;
  artistName?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const { t } = useI18n();
  return (
    <Link href={`/collection/${work.slug}`} className="group block">
      <div className="overflow-hidden bg-surface-2">
        <MediaImage
          src={work.image}
          srcSet={work.imageSet}
          alt={`${work.title}, ${work.medium.toLowerCase()}${artistName ? `, ${t.common.by(artistName)}` : ""}`}
          width={work.pixels.w}
          height={work.pixels.h}
          sizes={sizes}
          priority={priority}
          className="h-auto w-full transition-transform duration-[1200ms] ease-spring group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <p className="text-[15px] leading-snug font-medium tracking-tight">{work.title}</p>
          {artistName && <p className="text-sm text-muted">{artistName}</p>}
          {work.sold && <p className="text-sm font-medium text-accent-text">{t.common.sold}</p>}
        </div>
        <p className="shrink-0 font-mono text-xs text-muted">{formatSize(work)}</p>
      </div>
    </Link>
  );
}

/** Horizontal, swipeable row of works (Curator's Pick, New Arrivals, ...). */
export function WorkRail({
  title,
  works,
  artistNames,
  href,
}: {
  title?: string;
  works: Work[];
  artistNames?: Record<string, string>;
  href?: string;
}) {
  const { t } = useI18n();
  return (
    <div>
      {title && (
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-3xl font-semibold tracking-tighter md:text-4xl">{title}</h2>
          {href && (
            <Link href={href} className="text-sm font-medium whitespace-nowrap text-muted hover:text-accent-text">
              {t.common.viewAll}
            </Link>
          )}
        </div>
      )}
      <ul className={`no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0 ${title ? "mt-8" : ""}`}>
        {works.map((w) => (
          // Same image height for every work in the row; width follows the artwork's own proportions.
          <li
            key={w.slug}
            style={{ "--ar": w.pixels.w / w.pixels.h } as CSSProperties}
            className="w-[calc(18rem*var(--ar))] shrink-0 snap-start md:w-[calc(24rem*var(--ar))]"
          >
            <ArtworkCard work={w} artistName={artistNames?.[w.artist]} sizes="(min-width: 768px) 24rem, 72vw" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Portrait, or the artist's initials when no photo has been supplied yet. */
export function ArtistAvatar({ artist, className = "" }: { artist: Artist; className?: string }) {
  const { t } = useI18n();
  if (artist.portrait)
    return (
      <MediaImage
        src={artist.portrait}
        srcSet={artist.portraitSet}
        sizes="16rem"
        alt={t.common.portraitOf(artist.name)}
        width={210}
        height={237}
        className={`object-cover object-top ${className}`}
      />
    );
  const initials = artist.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <span aria-hidden className={`flex items-center justify-center bg-accent-soft font-display text-accent-text ${className}`}>
      {initials}
    </span>
  );
}
