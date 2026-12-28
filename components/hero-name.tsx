"use client";

import { useEffect, useRef } from "react";

import { LETRAS } from "./letras";
import { Primera } from "./primera";
import { sparks } from "./sparks";

/**
 * Portada: la garra real de Anvil III (16 cuadros de Fusion 360, del 0 abierta al 15 cerrada) suelta la «o» que le falta
 * al nombre, una vez por visita a la página, y se queda quieta. La versión con botones sigue en release.tsx.
 */
const N = 16;
const FRAME = { w: 1119, h: 762, cx: 490, cy: 500 }; // en cx, cy queda el centro de lo que agarra
const K = 320 / 262; // la «o» llena justo el hueco entre las dos palas
const UP = 470; // desde donde cae la letra
const TOP = 436 - UP - FRAME.cy * K;
const FALL = 0.42; // segundos hasta tocar el suelo
const src = (i: number, small = false) => `/p/hero/${small ? "s/" : ""}${String(i).padStart(2, "0")}.webp`;

const load = (url: string) => {
  const img = new Image();
  img.src = url;
  return img.decode().then(() => img);
};
const wait = (ms: number) => new Promise<null>((done) => window.setTimeout(() => done(null), ms));

const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);

/** Caída con rebote: 0 arriba, 1 en su sitio. */
const drop = (t: number) => {
  if (t <= 0) return 0;
  if (t < FALL) return (t / FALL) ** 2;
  const b = (t - FALL) / 0.28;
  return b < 1 ? 1 - 0.09 * 4 * b * (1 - b) : 1;
};

/** `lines` = 1 en pantalla ancha, 2 en el móvil. */
function Name({ lines }: { lines: 1 | 2 }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const letter = useRef<SVGGElement>(null);

  const target = lines === 1 ? 6 : 1; // la «o» que cae
  const cut = LETRAS[5].x;
  const width = lines === 1 ? LETRAS[9].x + LETRAS[9].w : cut - 46;
  const height = (lines === 1 ? 716 : 1306) - TOP;
  const tx = LETRAS[target].x;

  useEffect(() => {
    const box = root.current;
    const ctx = canvas.current?.getContext("2d");
    if (!box || !ctx) return;
    let gone = false;
    let raf = 0;

    const claw = (img: HTMLImageElement) => {
      ctx.clearRect(0, 0, FRAME.w, FRAME.h);
      ctx.drawImage(img, 0, 0, FRAME.w, FRAME.h);
      box.dataset.viva = "";
    };
    const lift = (y: number) => letter.current?.setAttribute("transform", `translate(0 ${-y})`);
    // El final: la letra en su sitio y la garra abierta, en grande para que quede nítida.
    const rest = () => {
      lift(0);
      load(src(0)).then((img) => !gone && claw(img), () => {});
    };

    const play = (all: HTMLImageElement[] | null) => {
      let t0 = 0;
      let hit = false;
      const step = (ms: number) => {
        t0 ||= ms;
        const t = (ms - t0) / 1000;
        if (all) claw(all[Math.round((1 - ease(Math.min(1, t / 0.3))) * (N - 1))]);
        lift(UP * (1 - drop(t - 0.1)));
        if (!hit && t >= FALL + 0.1) {
          hit = true;
          const svg = box.querySelector("svg");
          if (svg) sparks(svg, tx + 34, tx + 286, 584, 1);
        }
        if (t < FALL + 0.4) raf = requestAnimationFrame(step);
        else rest();
      };
      raf = requestAnimationFrame(step);
    };

    // La otra versión del nombre es la que se ve, o se ha pedido reducir el movimiento.
    if (!box.offsetParent || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rest();
      return () => {
        gone = true;
      };
    }

    const small = window.matchMedia("(max-width: 800px)").matches; // en el móvil, los mismos cuadros a la mitad
    const frames = Promise.all(Array.from({ length: N }, (_, i) => load(src(i, small)))).catch(() => null);
    const seen = new Promise<void>((done) => {
      const io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          io.disconnect();
          done();
        },
        { threshold: 0.4 },
      );
      io.observe(box);
    });
    (async () => {
      while (!gone && document.querySelector(".intro")) await wait(80); // primero se va la entrada
      await seen;
      // Si los cuadros tardan, la letra cae igual: el nombre nunca se queda sin ella.
      const [all] = await Promise.all([Promise.race([frames, wait(2500)]), wait(450)]);
      if (!gone) play(all);
    })();
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
    };
  }, [tx]);

  return (
    <div ref={root} className={`nombre ${lines === 1 ? "una" : "dos"}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <div
        className="garra"
        style={{ left: `${((tx + 160 - FRAME.cx * K) / width) * 100}%`, width: `${((FRAME.w * K) / width) * 100}%`, aspectRatio: `${FRAME.w} / ${FRAME.h}` }}
      >
        <Primera src={src(N - 1)} alt="" width={FRAME.w} height={FRAME.h} />
        <canvas ref={canvas} width={FRAME.w} height={FRAME.h} />
      </div>
      <svg viewBox={`0 ${TOP} ${width} ${height}`} aria-hidden="true">
        {LETRAS.map((l, i) => {
          const path = <path key={i} transform={lines === 1 || i < 5 ? `translate(${l.x} 0)` : `translate(${l.x - cut} 590)`} fillRule="evenodd" d={l.d} />;
          return i === target ? (
            <g key={i} ref={letter} className="suelta" transform={`translate(0 ${-UP})`}>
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

export function HeroName({ children }: { children: React.ReactNode }) {
  return (
    <section className="portada contenido">
      <noscript>
        <style>{".suelta { transform: none; }"}</style>
      </noscript>
      <Name lines={1} />
      <Name lines={2} />
      <div className="dice">{children}</div>
    </section>
  );
}
