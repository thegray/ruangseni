"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "@phosphor-icons/react";
import { useI18n } from "./i18n";

/**
 * Native <dialog> in the double-bezel frame. The browser handles focus trapping and Esc;
 * clicking the backdrop or the close button calls onClose.
 */
export function Modal({
  open,
  onClose,
  labelledBy,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby={labelledBy}
      className="m-auto w-[min(68rem,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] overflow-visible bg-transparent p-0 text-ink opacity-100 transition-[opacity,translate,scale,display,overlay] transition-discrete duration-700 ease-spring backdrop:bg-ink/40 backdrop:backdrop-blur-md backdrop:transition-opacity backdrop:duration-700 starting:translate-y-6 starting:scale-[0.97] starting:opacity-0 starting:backdrop:opacity-0 not-open:translate-y-6 not-open:opacity-0"
    >
      <div className="rounded-[2rem] bg-surface/40 p-1.5 shadow-[0_40px_120px_-40px_rgb(20_14_10/0.45)] ring-1 ring-white/10">
        <div className="relative max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-[calc(2rem-0.375rem)] bg-surface shadow-[inset_0_1px_1px_rgb(255_255_255/0.12)]">
          <button
            type="button"
            aria-label={t.common.close}
            onClick={onClose}
            className="absolute top-4 right-4 z-10 flex size-10 items-center justify-center rounded-xl bg-surface/80 ring-1 ring-line transition-transform duration-500 ease-spring hover:rotate-90 active:scale-95"
          >
            <X size={16} weight="light" />
          </button>
          {children}
        </div>
      </div>
    </dialog>
  );
}
