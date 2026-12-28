"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "./icons";

/** Vídeo corto y mudo: se ve una vez al llegar, se para si deja de verse y se repite con el botón de su pie. */
export function Clip({
  src,
  small,
  poster,
  posterSmall,
  width,
  height,
  alt,
  again,
  first,
  children,
}: {
  src: string;
  small?: string;
  poster: string;
  posterSmall?: string;
  width: number;
  height: number;
  alt: string;
  again: string;
  /** Es lo primero que se ve: el poster va delante y el video espera a que la pagina este pintada. */
  first?: boolean;
  /** Pie: etiqueta y texto. */
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [covered, setCovered] = useState(false); // el video tapa el poster

  const play = () => {
    const el = ref.current;
    if (!el) return;
    if (!el.src) el.src = small && window.matchMedia("(max-width: 800px)").matches ? small : src;
    el.currentTime = 0;
    el.play().catch(() => {});
  };

  useEffect(() => {
    const el = ref.current;
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!el || saver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        away.observe(el);
        if (!first) return play();
        const later = () => (timer = window.setTimeout(play, 1200));
        if (document.readyState === "complete") later();
        else window.addEventListener("load", later, { once: true });
      },
      { threshold: 0.55 },
    );
    const away = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) el.pause();
      else if (el.src && el.currentTime > 0 && !el.ended) el.play().catch(() => {});
    });
    io.observe(el);
    return () => {
      io.disconnect();
      away.disconnect();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <figure>
      <div className="clip" data-tapado={covered || undefined}>
        <picture>
          {posterSmall && <source media="(max-width: 800px)" srcSet={posterSmall} />}
          <img
            src={poster}
            alt=""
            width={width}
            height={height}
            loading={first ? undefined : "lazy"}
            fetchPriority={first ? "high" : undefined}
            decoding="async"
          />
        </picture>
        <video
          ref={ref}
          muted
          playsInline
          preload="none"
          width={width}
          height={height}
          aria-label={alt}
          onPlaying={() => {
            setPlaying(true);
            setCovered(true);
          }}
          onEnded={() => setPlaying(false)}
        />
      </div>
      <figcaption>
        {children}
        <button type="button" className="enlazado otra" onClick={play} aria-disabled={playing || undefined}>
          <Icon name="again" /> {again}
        </button>
      </figcaption>
    </figure>
  );
}
