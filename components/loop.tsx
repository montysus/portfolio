"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "./icons";
import { useT } from "./idioma";

type Props = {
  src: string;
  small?: string;
  poster: string;
  posterSmall?: string;
  width: number;
  height: number;
  alt: string;
  /** Es lo primero de la página: la foto va delante y el video espera a que esté pintada. */
  first?: boolean;
  /** Rótulos pegados al borde de abajo del video, antes del pie. */
  under?: React.ReactNode;
  /** Pie: etiqueta, texto y otros botones. */
  children?: React.ReactNode;
};

/**
 * Video en bucle y sin sonido. Se descarga cuando va a verse, se para al salir de pantalla
 * y con «reducir movimiento» o ahorro de datos queda su foto, con el botón para ponerlo en marcha.
 */
export function Loop({ src, small, poster, posterSmall, width, height, alt, first, under, children }: Props) {
  const { t } = useT();
  const ref = useRef<HTMLVideoElement>(null);
  const mine = useRef(false); // lo paro la persona: no se arranca solo
  const [on, setOn] = useState(false);
  const [covered, setCovered] = useState(false);

  const play = () => {
    const el = ref.current;
    if (!el) return;
    if (!el.src) el.src = small && window.matchMedia("(max-width: 800px)").matches ? small : src;
    el.play().catch(() => {});
  };

  useEffect(() => {
    const el = ref.current;
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!el || saver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let inside = false;
    let painted = !first;
    const start = () => {
      if (inside && painted && !mine.current) play();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        inside = e.isIntersecting;
        if (inside) start();
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    const later = () => {
      timer = window.setTimeout(() => {
        painted = true;
        start();
      }, 900);
    };
    if (first) {
      if (document.readyState === "complete") later();
      else window.addEventListener("load", later, { once: true });
    }
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("load", later);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <figure className="bucle">
      <div className="toma-real" data-tapado={covered || undefined} style={{ "--razon": `${width} / ${height}` } as React.CSSProperties}>
        <picture>
          {posterSmall && <source media="(max-width: 800px)" srcSet={posterSmall} />}
          <img src={poster} alt={alt} width={width} height={height} loading={first ? undefined : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" />
        </picture>
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          width={width}
          height={height}
          aria-hidden="true"
          tabIndex={-1}
          onPlay={() => setOn(true)}
          onPlaying={() => setCovered(true)}
          onPause={() => setOn(false)}
        />
      </div>
      {under}
      <figcaption>
        <button
          type="button"
          className="redondo"
          aria-label={t(on ? "Pause the video" : "Play the video")}
          onClick={() => {
            mine.current = on;
            if (on) ref.current?.pause();
            else play();
          }}
        >
          <Icon name={on ? "pause" : "play"} filled={!on} />
        </button>
        {children}
      </figcaption>
    </figure>
  );
}
