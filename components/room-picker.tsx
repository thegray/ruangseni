"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { Container } from "./ui";
import { FadeIn, LineReveal, Reveal } from "./motion";
import { Modal } from "./modal";
import type { GalleryRoom } from "./gallery-view";
import { useI18n } from "./i18n";

const mb = (bytes: number) => `${(bytes / 1_000_000).toFixed(bytes < 1_000_000 ? 2 : 1)} MB`;

/** Room list shown before any 3D loads; a room's model downloads only after Enter in its preview. */
export function RoomPicker({
  rooms,
  paintings,
  onEnter,
}: {
  rooms: GalleryRoom[];
  paintings: (room: GalleryRoom) => number;
  onEnter: (id: string) => void;
}) {
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [open, setOpen] = useState(false); // separate from previewId so content stays while the popup fades out
  const preview = rooms.find((r) => r.id === previewId);
  const { t } = useI18n();
  const g = t.gallery;

  return (
    <Container className="pt-36 pb-32 md:pt-44 md:pb-40">
      <FadeIn>
        <span className="inline-flex rounded-full bg-ink/[0.05] px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-muted uppercase ring-1 ring-line">
          {g.kicker}
        </span>
      </FadeIn>
      <div className="mt-6 grid gap-8 md:grid-cols-12 md:items-end">
        <h1 className="text-5xl font-semibold tracking-tighter md:col-span-7 md:text-7xl">
          <LineReveal lines={g.title} />
        </h1>
        <FadeIn delay={0.25} className="md:col-span-4 md:col-start-9">
          <p className="max-w-[40ch] text-lg leading-relaxed text-ink-2">
            {g.text}
          </p>
        </FadeIn>
      </div>

      <ul className="mt-20 grid gap-6 md:mt-28 md:grid-cols-12 md:gap-8">
        {rooms.map((room, i) => (
          <Reveal
            as="li"
            key={room.id}
            delay={i * 0.12}
            className="md:col-span-6"
          >
            <button
              type="button"
              onClick={() => {
                setPreviewId(room.id);
                setOpen(true);
              }}
              aria-haspopup="dialog"
              className="group block w-full text-left transition-transform duration-700 ease-spring hover:scale-[1.03] active:scale-[1.01] motion-reduce:hover:scale-100"
            >
              <div className="rounded-[2rem] bg-ink/[0.03] p-1.5 ring-1 ring-line">
                <div className="overflow-hidden rounded-[calc(2rem-0.375rem)] bg-surface p-2 shadow-[inset_0_1px_1px_rgb(255_255_255/0.12)]">
                  <div className="overflow-hidden rounded-[calc(2rem-0.375rem-0.5rem)] bg-surface-2">
                    <Image
                      unoptimized // straight from R2
                      src={room.preview}
                      alt={g.renderAlt(room.label)}
                      width={1600}
                      height={1000}
                      sizes="(min-width: 768px) 58vw, 100vw"
                      priority={i === 0}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-6 px-3 pt-6 pb-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs text-muted">
                        {String(i + 1).padStart(2, "0")} / {g.paintingsCount(paintings(room))}
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tighter md:text-3xl">{room.label}</h2>
                      <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-muted">{room.description}</p>
                    </div>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-ink text-bg transition-transform duration-500 ease-spring group-hover:translate-x-1 group-hover:-translate-y-px group-hover:scale-105">
                      <ArrowUpRight size={18} weight="light" />
                    </span>
                  </div>
                </div>
              </div>
            </button>
          </Reveal>
        ))}
      </ul>

      <Modal open={open} onClose={() => setOpen(false)} labelledBy="room-preview-title">
        {preview ? (
          <div className="grid md:grid-cols-[1.45fr_1fr]">
            <div className="p-2">
              <Image
                unoptimized // straight from R2
                src={preview.preview}
                alt={g.renderAlt(preview.label)}
                width={1600}
                height={1000}
                sizes="(min-width: 768px) 40rem, 100vw"
                className="aspect-[16/10] h-full w-full rounded-[calc(2rem-0.375rem-0.5rem)] object-cover"
              />
            </div>
            <div className="flex flex-col gap-6 p-6 md:p-8 md:pt-16">
              <span className="w-max rounded-full bg-ink/[0.05] px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-muted uppercase ring-1 ring-line">
                {g.room} {String(rooms.indexOf(preview) + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 id="room-preview-title" className="text-4xl font-semibold tracking-tighter">
                  {preview.label}
                </h2>
                <p className="mt-3 leading-relaxed text-ink-2">{preview.description}</p>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-t border-line pt-6 text-sm">
                <dt className="text-muted">{g.paintings}</dt>
                <dd>{paintings(preview)}</dd>
                <dt className="text-muted">{g.download}</dt>
                <dd className="font-mono text-xs leading-5">{mb(preview.download)}</dd>
                <dt className="text-muted">{g.controls}</dt>
                <dd>{g.controlsText}</dd>
                <dt className="text-muted">{g.model}</dt>
                <dd>
                  <a
                    href={preview.credit.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 underline decoration-line-strong underline-offset-4 transition-colors duration-500 ease-spring hover:text-accent-text"
                  >
                    {preview.credit.name} {g.onCgtrader}
                    <ArrowUpRight size={12} weight="light" />
                  </a>
                </dd>
              </dl>
              <button
                type="button"
                onClick={() => onEnter(preview.id)}
                className="group mt-auto inline-flex w-full items-center justify-between gap-3 rounded-xl bg-ink py-2 pr-2 pl-6 text-[15px] font-medium text-bg transition-transform duration-500 ease-spring active:scale-[0.98] md:w-max"
              >
                {g.enter}
                <span className="flex size-9 items-center justify-center rounded-lg bg-white/15 transition-transform duration-500 ease-spring group-hover:translate-x-1 group-hover:-translate-y-px group-hover:scale-105">
                  <ArrowUpRight size={16} weight="light" />
                </span>
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </Container>
  );
}
