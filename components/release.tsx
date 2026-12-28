"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { LETRAS } from "./letras";
import { sparks } from "./sparks";

/** Garra real de Anvil III (animación de Fusion 360): 16 cuadros, del 0 (abierta) al 15 (cerrada). */
const N = 16;
const FRAME = { w: 1119, h: 762, cx: 490, cy: 500 }; // en cx, cy queda el centro de lo que agarra
const K = 320 / 262; // la «o» llena justo el hueco entre las dos palas
const UP = 470; // lo que se levanta la letra
const NARROW = "(max-width: 800px)"; // en el movil, los mismos cuadros a la mitad
const src = (i: number, small = false) => `/p/hero/${small ? "s/" : ""}${String(i).padStart(2, "0")}.webp`;

let cache: Promise<HTMLImageElement[]> | null = null;
const frames = () =>
  (cache ??= Promise.all(
    Array.from({ length: N }, (_, i) => {
      const img = new Image();
      img.src = src(i, window.matchMedia(NARROW).matches);
      return img.decode().then(() => img);
    }),
  ).catch((e) => {
    cache = null;
    throw e;
  }));

const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);
const part = (t: number, from: number, long: number) => ease(Math.min(1, Math.max(0, t - from) / long));

/** Caída con rebote: 0 arriba, 1 en su sitio. */
const fall = (t: number) => {
  if (t <= 0) return 0;
  if (t < 0.34) return (t / 0.34) ** 2;
  const b = (t - 0.34) / 0.24;
  return b < 1 ? 1 - 0.09 * 4 * b * (1 - b) : 1;
};

/** El nombre con una letra en la garra. `lines` = 1 en pantalla ancha, 2 en el móvil. */
function Name({ lines, open, onIdle }: { lines: 1 | 2; open: boolean; onIdle: () => void }) {
  const target = lines === 1 ? 6 : 1;
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const letter = useRef<SVGGElement>(null);
  const now = useRef(false);

  const breakAt = LETRAS[5].x;
  const width = lines === 1 ? LETRAS[9].x + LETRAS[9].w : breakAt - 46;
  const place = (i: number): [number, number] => (lines === 1 || i < 5 ? [LETRAS[i].x, 0] : [LETRAS[i].x - breakAt, 590]);
  const top = 436 - UP - FRAME.cy * K;
  const height = (lines === 1 ? 716 : 1306) - top;
  const [tx] = place(target);

  useEffect(() => {
    const box = root.current;
    const ctx = canvas.current?.getContext("2d");
    if (!box || !ctx || now.current === open) return;
    if (!box.offsetParent) {
      now.current = open; // la otra versión del nombre es la que se ve
      return;
    }
    let gone = false;
    let raf = 0;
    frames().then(
      (all) => {
        if (gone) return;
        now.current = open;
        const draw = (frame: number, lift: number, claw: number) => {
          letter.current?.setAttribute("transform", `translate(0 ${-lift})`);
          box.style.setProperty("--garra", String(claw));
          ctx.clearRect(0, 0, FRAME.w, FRAME.h);
          ctx.drawImage(all[Math.max(0, Math.min(N - 1, Math.round(frame)))], 0, 0);
          box.dataset.viva = "";
        };
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          draw(open ? 0 : N - 1, open ? 0 : UP, 0);
          onIdle();
          return;
        }
        const t0 = performance.now();
        let hit = false;
        const step = (ms: number) => {
          const t = Math.max(0, ms - t0) / 1000;
          if (open) {
            if (!hit && t > 0.44) {
              hit = true;
              const svg = box.querySelector("svg");
              if (svg) sparks(svg, tx + 34, tx + 286, 584, 1);
            }
            draw((1 - part(t, 0, 0.3)) * (N - 1), UP * (1 - fall(t - 0.1)), 0);
          } else {
            const up = part(t, 0.9, 0.6);
            draw(part(t, 0.5, 0.35) * (N - 1), UP * up, UP * (part(t, 0, 0.5) - up));
          }
          if (t < (open ? 0.8 : 1.55)) raf = requestAnimationFrame(step);
          else onIdle();
        };
        raf = requestAnimationFrame(step);
      },
      () => !gone && onIdle(),
    );
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
    };
  }, [open, onIdle, tx]);

  const cx = tx + 160;
  return (
    <div ref={root} className={`nombre ${lines === 1 ? "una" : "dos"}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <div
        className="garra"
        style={
          {
            left: `${((cx - FRAME.cx * K) / width) * 100}%`,
            width: `${((FRAME.w * K) / width) * 100}%`,
            aspectRatio: `${FRAME.w} / ${FRAME.h}`,
            "--paso": `${100 / (FRAME.h * K)}%`,
          } as React.CSSProperties
        }
      >
        <picture>
          <source media={NARROW} srcSet={src(N - 1, true)} />
          <img src={src(N - 1)} alt="" width={FRAME.w} height={FRAME.h} fetchPriority="high" />
        </picture>
        <canvas ref={canvas} width={FRAME.w} height={FRAME.h} />
      </div>
      <svg viewBox={`0 ${top} ${width} ${height}`} aria-hidden="true">
        {LETRAS.map((l, i) => {
          const [x, y] = place(i);
          const path = <path key={i} transform={`translate(${x} ${y})`} fillRule="evenodd" d={l.d} />;
          return i === target ? (
            <g key={i} ref={letter} transform={`translate(0 ${-UP})`}>
              {path}
            </g>
          ) : (
            path
          );
        })}
      </svg>
    </div>
  );
}

/** Portada: la garra de Anvil III suelta la letra que le falta al nombre. */
export function Release({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(true);

  // La primera vez se suelta sola, cuando ya se ha ido la entrada.
  useEffect(() => {
    let timer = 0;
    const go = () => {
      const wait = document.querySelector(".intro");
      timer = window.setTimeout(wait ? go : () => setOpen(true), wait ? 120 : 450);
    };
    // los cuadros, cuando la pagina ya esta pintada: no compiten con ella
    const fetchThem = () => {
      timer = window.setTimeout(() => frames().then(go, () => setBusy(false)), 900);
    };
    if (document.readyState === "complete") fetchThem();
    else window.addEventListener("load", fetchThem, { once: true });
    return () => {
      window.removeEventListener("load", fetchThem);
      window.clearTimeout(timer);
    };
  }, []);

  const idle = useCallback(() => setBusy(false), []);

  return (
    <section className="portada contenido">
      <Name lines={1} open={open} onIdle={idle} />
      <Name lines={2} open={open} onIdle={idle} />
      <div className="dice">
        {children}
        <button
          type="button"
          className="boton"
          aria-disabled={busy || undefined}
          onClick={() => {
            if (busy) return;
            setBusy(true);
            setOpen(!open);
          }}
        >
          {open ? "Pick it up" : "Drop it"}
        </button>
      </div>
    </section>
  );
}
