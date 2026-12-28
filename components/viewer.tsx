"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Icon } from "./icons";
import { useT } from "./idioma";

export type ViewerItem = { type: "image" | "video"; src: string; alt: string };

/**
 * Galería a pantalla completa con teclado y gestos. Envuelve cualquier rejilla: los enlaces
 * con data-ver="n" abren el elemento n. Sin JavaScript el enlace abre el archivo.
 */
export function Viewer({
  items,
  children,
}: {
  items: ViewerItem[];
  children: React.ReactNode;
}) {
  const { t } = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<number | null>(null);
  const [at, setAt] = useState<number | null>(null);
  const move = useCallback(
    (d: number) => setAt((n) => (n === null ? n : (n + d + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    const el = dialog.current;
    if (at !== null && el && !el.open) el.showModal();
  }, [at]);

  const item = at === null ? null : items[at];

  return (
    <>
      <div
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          const a = (e.target as HTMLElement).closest<HTMLElement>("[data-ver]");
          if (!a) return;
          e.preventDefault();
          setAt(Number(a.dataset.ver));
        }}
      >
        {children}
      </div>
      <dialog
        ref={dialog}
        className="visor"
        aria-label={t("Viewer")}
        onClose={() => setAt(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onPointerDown={(e) => (start.current = e.clientX)}
        onPointerUp={(e) => {
          if (start.current === null || (e.target as HTMLElement).closest("button, video")) return;
          const d = e.clientX - start.current;
          start.current = null;
          if (Math.abs(d) > 40) move(d < 0 ? 1 : -1);
        }}
      >
        {item && (
          <>
            <div className="alto">
              <span aria-live="polite">
                {at! + 1} / {items.length}
              </span>
              <button type="button" className="redondo" aria-label={t("Close")} autoFocus onClick={() => dialog.current?.close()}>
                <Icon name="close" />
              </button>
            </div>
            <div className="lienzo">
              {item.type === "video" ? (
                <video key={item.src} src={item.src} controls autoPlay playsInline aria-label={item.alt} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={item.src} src={item.src} alt={item.alt} draggable={false} />
              )}
            </div>
            <div className="bajo">
              {items.length > 1 && (
                <>
                  <button type="button" className="redondo" aria-label={t("Previous")} onClick={() => move(-1)}>
                    <Icon name="left" />
                  </button>
                  <button type="button" className="redondo" aria-label={t("Next")} onClick={() => move(1)}>
                    <Icon name="right" />
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
