"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  frames: string;
  count: number;
  width: number;
  height: number;
  alt: string;
  stages?: { until: number; value: string; label: string }[];
  children: React.ReactNode;
};

const NARROW = "(max-width: 800px)"; // en el movil, los mismos cuadros a la mitad
const src = (frames: string, i: number, small = false) => `${frames}${small ? "s/" : ""}${String(i).padStart(2, "0")}.webp`;

/**
 * Secuencia ligada al scroll: la sección se queda quieta mientras los fotogramas avanzan.
 * No toca el scroll; con «reducir movimiento» o sin JavaScript queda una imagen fija.
 */
export function Sequence({ frames, count, width, height, alt, stages, children }: Props) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLImageElement>(null);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const el = section.current;
    const view = canvas.current;
    if (!el || !view || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = view.getContext("2d");
    if (!ctx) return;
    const small = window.matchMedia(NARROW).matches;
    const step = small ? 2 : 1;
    const images: HTMLImageElement[] = [];
    let raf = 0;
    let timer = 0;
    let shown = -1;

    const draw = () => {
      raf = 0;
      const box = el.getBoundingClientRect();
      const run = box.height - window.innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -box.top / run)) : 0;
      if (stages) setStage(Math.max(0, stages.findIndex((s) => p <= s.until)));
      let i = Math.round(p * (images.length - 1));
      while (i > 0 && !(images[i]?.complete && images[i].naturalWidth)) i--;
      const img = images[i];
      if (!img?.complete || !img.naturalWidth || i === shown) return;
      shown = i;
      ctx.clearRect(0, 0, view.width, view.height);
      ctx.drawImage(img, 0, 0, view.width, view.height);
      if (still.current) still.current.style.visibility = "hidden";
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(draw);
    };
    const load = () => {
      window.clearTimeout(timer);
      if (images.length) return;
      for (let i = 0; i < count; i += step) {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          shown = -1;
          onScroll();
        };
        img.src = src(frames, i, small);
        images.push(img);
      }
    };
    const near = new IntersectionObserver(
      (e) => {
        if (!e[0].isIntersecting) return;
        near.disconnect();
        // al primer gesto, o cuando la pagina ya esta pintada: no compiten con ella
        timer = window.setTimeout(load, 1500);
        window.addEventListener("scroll", load, { passive: true, once: true });
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
      },
      { rootMargin: "50% 0px" },
    );
    near.observe(el);
    return () => {
      near.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", load);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [frames, count, stages]);

  return (
    <section ref={section} className="secuencia">
      <div className="pegado">
        <div className="contenido">
          <div className="dicho">
            {children}
            {stages && (
              <ul className="gestos">
                {stages.map((s, i) => (
                  <li key={s.value} data-ahora={i === stage || undefined}>
                    <strong>{s.value}</strong>
                    <span>{s.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="pinza" role="img" aria-label={alt}>
            <picture>
              <source media={NARROW} srcSet={src(frames, 0, true)} />
              <img ref={still} src={src(frames, 0)} alt="" width={width} height={height} fetchPriority="high" />
            </picture>
            <canvas ref={canvas} width={width} height={height} />
          </div>
        </div>
      </div>
    </section>
  );
}
