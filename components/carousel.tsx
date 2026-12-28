"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Icon } from "./icons";
import { useT } from "./idioma";

export type Slide = { src: string; alt: string; name: string; tag: string; tone?: string };

/**
 * Fila de imágenes pequeñas que avanza de una en una y vuelve a empezar sin salto: va dos veces seguida.
 * También se arrastra con el dedo. Se para al pasar el ratón, al salir de pantalla, con su botón
 * y no se mueve sola con «reducir movimiento».
 */
export function Carousel({ items, label }: { items: Slide[]; label: string }) {
  const { t } = useT();
  const row = useRef<HTMLUListElement>(null);
  const busy = useRef(false); // hay un ratón, un dedo o el foco encima
  const [stopped, setStopped] = useState(false);

  const step = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const lap = (el.children[items.length] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
    const one = lap / items.length;
    const at = Math.round(el.scrollLeft / one);
    const from = dir > 0 && at >= items.length ? at - items.length : dir < 0 && at <= 0 ? at + items.length : at;
    if (from !== at) el.scrollTo({ left: from * one, behavior: "instant" });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: (from + dir) * one, behavior: still ? "instant" : "smooth" });
  };

  useEffect(() => {
    const el = row.current;
    if (!el || stopped || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let inside = false;
    const io = new IntersectionObserver(([e]) => (inside = e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    const timer = window.setInterval(() => {
      if (inside && !busy.current && !document.hidden) step(1);
    }, 2600);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopped]);

  const hold = (on: boolean) => () => {
    busy.current = on;
  };

  return (
    <div className="carrusel" role="group" aria-label={label}>
      <ul ref={row} onPointerEnter={hold(true)} onPointerLeave={hold(false)} onPointerCancel={hold(false)}>
        {[...items, ...items].map((s, i) => (
          <li key={i} aria-hidden={i >= items.length || undefined}>
            <figure>
              <div className="foto" style={s.tone ? { background: s.tone } : undefined}>
                <Image src={s.src} alt={i < items.length ? s.alt : ""} width={900} height={675} sizes="(max-width: 1240px) 280px, 24vw" loading="eager" draggable={false} />
              </div>
              <figcaption>
                <span className="sello">{s.tag}</span> {s.name}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="mandos-fila">
        <button type="button" className="redondo" aria-label={t("Previous")} onClick={() => step(-1)}>
          <Icon name="left" />
        </button>
        <button type="button" className="redondo parar" aria-label={t(stopped ? "Play" : "Pause")} onClick={() => setStopped(!stopped)}>
          <Icon name={stopped ? "play" : "pause"} filled={stopped} />
        </button>
        <button type="button" className="redondo" aria-label={t("Next")} onClick={() => step(1)}>
          <Icon name="right" />
        </button>
      </div>
    </div>
  );
}
