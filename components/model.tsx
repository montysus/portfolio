"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Icon } from "./icons";
import { useT } from "./idioma";

/** Modelo 3D: imagen previa y, solo si se pide, se descargan el visor y la pieza. */
export function Model({ src, poster, title }: { src: string; poster: string; title: string }) {
  const { t } = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [asked, setAsked] = useState(false);
  const [state, setState] = useState<"loading" | "live" | "failed">("loading");

  useEffect(() => {
    const view = canvas.current;
    if (!asked || !view) return;
    let stop: (() => void) | undefined;
    let gone = false;
    import("@/lib/viewer3d")
      .then((m) => m.open(view, src))
      .then((s) => {
        if (gone) return s.stop();
        stop = s.stop;
        setState("live");
      })
      .catch(() => !gone && setState("failed"));
    return () => {
      gone = true;
      stop?.();
    };
  }, [asked, src]);

  const live = asked && state === "live";

  return (
    <figure>
      <div className="modelo">
        {!live && <Image src={poster} alt={title} fill sizes="(max-width: 800px) 160vw, 1280px" />}
        <canvas
          ref={canvas}
          hidden={!asked || state === "failed"}
          aria-label={`${title}. ${t("3D view. Drag to rotate.")}`}
          tabIndex={live ? 0 : -1}
        />
        {!asked && (
          <button type="button" className="boton" onClick={() => setAsked(true)}>
            <Icon name="cube" /> {t("View in 3D")}
          </button>
        )}
        {asked && state === "loading" && <span className="aviso" role="status">{t("Loading model…")}</span>}
        {state === "failed" && <span className="aviso" role="status">{t("This model could not be shown on this device.")}</span>}
      </div>
      <figcaption>
        {title}
        {live && `. ${t("Drag to turn it. Ctrl and scroll, or + and −, to zoom.")}`}
      </figcaption>
    </figure>
  );
}
