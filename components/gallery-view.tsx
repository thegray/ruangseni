"use client";

import dynamic from "next/dynamic";
import { Link } from "@/components/i18n";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, SquaresFour } from "@phosphor-icons/react";
import { Modal } from "./modal";
import { RoomPicker } from "./room-picker";
import { formatSize, type Work } from "@/lib/data";
import { useI18n } from "./i18n";

export type GalleryWork = Pick<Work, "slug" | "title" | "medium" | "size" | "image" | "pixels"> & { artistName: string };

type View = { position: [number, number, number]; target: [number, number, number] };
export type GalleryRoom = {
  id: string;
  label: string;
  model: string;
  environment: string; // HDR lighting
  collision: string; // simplified walls and floors for first-person walking
  credit: { name: string; url: string }; // author of the 3D model
  description: string;
  preview: string; // still rendered from the Blender file's camera
  download: number; // bytes of the room model, shown before entering
  camera: View;
  slots: { position: [number, number, number]; normal: [number, number, number]; distance: number }[];
};

// WebGL only runs in the browser, so the scene is never server-rendered.
const GalleryScene = dynamic(() => import("./gallery-scene"), {
  ssr: false,
  loading: () => <Loading />,
});

function Loading() {
  const { t } = useI18n();
  return <p className="grid h-full place-items-center text-sm text-muted">{t.gallery.loading}</p>;
}

export function GalleryView({ rooms, works }: { rooms: GalleryRoom[]; works: GalleryWork[] }) {
  const [roomId, setRoomId] = useState(rooms[0].id);
  const [go, setGo] = useState<{ stop: number | null }>({ stop: null }); // where the walker is placed
  const [active, setActive] = useState<number | null>(null); // the painting you are facing
  const [popup, setPopup] = useState<number | null>(null);
  const [shown, setShown] = useState<GalleryWork | null>(null); // kept while the popup fades out
  const [started, setStarted] = useState(false); // the 3D scene only downloads after Enter
  const room = rooms.find((r) => r.id === roomId)!;
  const { t } = useI18n();
  const g = t.gallery;
  const count = Math.min(works.length, room.slots.length);
  const step = (d: number) => {
    if (!count) return;
    const from = active ?? go.stop ?? (d > 0 ? -1 : 0);
    setGo({ stop: (from + d + count) % count });
  };
  const work = active === null ? null : works[active];
  const openWork = (i: number | null) => {
    setPopup(i);
    if (i !== null) setShown(works[i]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!started || popup !== null) return;
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else return;
      e.preventDefault(); // arrows jump between paintings instead of scrolling the page
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!started)
    return (
      <RoomPicker
        rooms={rooms}
        paintings={(r) => Math.min(works.length, r.slots.length)}
        onEnter={(id) => {
          setRoomId(id);
          setGo({ stop: null });
          setActive(null);
          setStarted(true);
          window.scrollTo(0, 0); // the picker may be scrolled; the room fills the first screen
        }}
      />
    );

  return (
    <div className="relative h-[100svh] pt-16">
      <GalleryScene room={room} works={works} go={go} onSelect={openWork} onLook={setActive} />

      <div className="pointer-events-none absolute inset-x-0 top-20 flex justify-center px-4">
        <button
          type="button"
          onClick={() => {
            setStarted(false);
            window.scrollTo(0, 0);
          }}
          className="group pointer-events-auto inline-flex items-center gap-3 rounded-xl bg-glass py-1.5 pr-4 pl-1.5 text-sm ring-1 ring-line backdrop-blur-2xl transition-transform duration-500 ease-spring active:scale-[0.98]"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-ink/[0.06] transition-transform duration-500 ease-spring group-hover:scale-105">
            <SquaresFour size={14} weight="light" />
          </span>
          <span className="text-muted">{g.allRooms}</span>
          <span className="font-medium">{room.label}</span>
        </button>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-4">
        <div className="pointer-events-auto flex w-full max-w-xl items-center gap-3 rounded-3xl border border-line bg-glass p-3 backdrop-blur-2xl">
          <button
            type="button"
            aria-label={g.prev}
            onClick={() => step(-1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink/[0.06]"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="min-w-0 flex-1 text-center" aria-live="polite">
            {work ? (
              <>
                <p className="truncate font-medium">{work.title}</p>
                <p className="truncate text-sm text-muted">
                  {[work.artistName, work.medium, formatSize(work)].filter(Boolean).join(" · ")}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted">
                {g.help}
              </p>
            )}
          </div>
          {work ? (
            <button
              type="button"
              aria-label={g.detailsOf(work.title)}
              onClick={() => openWork(active)}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink text-bg"
            >
              <ArrowUpRight size={16} />
            </button>
          ) : null}
          <button
            type="button"
            aria-label={g.next}
            onClick={() => step(1)}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink/[0.06]"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <Modal open={popup !== null} onClose={() => setPopup(null)} labelledBy="gallery-popup-title">
        {shown ? (
          <div className="grid md:grid-cols-[1.45fr_1fr]">
            <div className="grid place-items-center bg-surface-2/60 p-4 md:p-8">
              {/* eslint-disable-next-line @next/next/no-img-element -- already loaded as a texture, plain img reuses the cache */}
              <img
                src={shown.image}
                crossOrigin="anonymous" // same request mode as the texture, so the browser reuses it
                alt={shown.title}
                width={shown.pixels.w}
                height={shown.pixels.h}
                className="max-h-[70dvh] w-auto object-contain shadow-[0_30px_60px_-30px_rgb(20_14_10/0.5)]"
              />
            </div>
            <div className="flex flex-col gap-6 p-6 md:p-8 md:pt-16">
              <h2 id="gallery-popup-title" className="text-3xl font-semibold tracking-tighter md:text-4xl">
                {shown.title}
              </h2>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-t border-line pt-6 text-sm">
                <dt className="text-muted">{g.artist}</dt>
                <dd>{shown.artistName}</dd>
                <dt className="text-muted">{g.medium}</dt>
                <dd>{shown.medium}</dd>
                {shown.size && (
                  <>
                    <dt className="text-muted">{g.size}</dt>
                    <dd>{formatSize(shown)}</dd>
                  </>
                )}
              </dl>
              <Link
                href={`/collection/${shown.slug}`}
                target="_blank"
                className="mt-auto inline-flex items-center gap-2 text-sm text-muted transition-colors duration-500 ease-spring hover:text-ink"
              >
                {g.fullDetails} <ArrowUpRight size={14} weight="light" />
              </Link>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
