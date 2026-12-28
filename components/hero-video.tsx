"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Icon } from "./icons";
import { useT } from "./idioma";

/** El póster se pinta al momento; el vídeo llega después, sin competir con la carga. */
export function HeroVideo({
  video,
  videoSmall,
  poster,
}: {
  video: string;
  videoSmall: string;
  poster: string;
}) {
  const { t } = useT();
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!el || saver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => {
        el.src = window.matchMedia("(max-width: 800px)").matches ? videoSmall : video;
        el.play().catch(() => {});
      }, 1200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, [video, videoSmall]);

  return (
    <>
      <div className="fondo">
        <Image src={poster} alt="" fill priority sizes="(orientation: portrait) 150vh, 100vw" quality={70} />
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={(e) => {
            e.currentTarget.dataset.listo = "";
            setOn(true);
            setPaused(false);
          }}
          onPause={() => setPaused(true)}
        />
      </div>
      {on && (
        <button
          type="button"
          className="pausa"
          aria-label={t(paused ? "Play background video" : "Pause background video")}
          onClick={() => {
            const el = ref.current;
            if (!el) return;
            if (el.paused) el.play().catch(() => {});
            else el.pause();
          }}
        >
          <Icon name={paused ? "play" : "pause"} filled={paused} />
        </button>
      )}
    </>
  );
}
