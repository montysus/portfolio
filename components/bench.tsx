"use client";

import { useEffect, useRef, useState } from "react";

import type { Control, Live, Scene } from "@/lib/scenes";
import { TOOLS } from "@/lib/tools";

import { sparks } from "./sparks";
import { SticksView } from "./twin";
import { useT } from "./idioma";

const MODEL: Record<string, Control[]> = {
  fusion: [],
  bambu: [{ id: "layer", label: "Layer", min: 1, max: 1160, step: 1, value: 1000 }],
};

const values = (list: Control[]) => Object.fromEntries(list.map((c) => [c.id, c.value]));
const decimals = (c: Control) => (String(c.step).split(".")[1] ?? "").length;

/** La demo de una herramienta. Su código se descarga solo al abrirla. */
export function Bench({ id }: { id: string }) {
  const { t, n } = useT();
  const [scene, setScene] = useState<{ id: string; controls: Control[]; buttons: string[] } | null>(null);
  const [vals, setVals] = useState<Record<string, number>>({});
  const [failed, setFailed] = useState(false);
  const live = useRef<Live | null>(null);
  const shared = useRef<Record<string, number>>({});
  const root = useRef<HTMLDivElement>(null);
  const flat = useRef<HTMLCanvasElement>(null);
  const solid = useRef<HTMLDivElement>(null);
  const said = useRef<HTMLParagraphElement>(null);
  const code = useRef<HTMLPreElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const cutAt = useRef<((u: number) => void) | null>(null);
  const tool = TOOLS.find((t) => t.id === id)!;
  const isModel = id in MODEL;
  const isPilot = id === "betaflight"; // su propia escena 3D, con dos palancas

  useEffect(() => {
    const box = root.current;
    if (!box || id === "betaflight") return;
    let gone = false;
    let stop = () => {};
    const say = (s: string) => {
      if (said.current && said.current.textContent !== s) said.current.textContent = s;
    };
    // la escena tambien puede mover su mando (el reloj de una repeticion, la capa que se imprime)
    const set = (key: string, value: number) => {
      shared.current = { ...shared.current, [key]: value };
      setVals(shared.current);
    };
    const write = (s: string) => {
      if (code.current && code.current.textContent !== s) code.current.textContent = s;
    };
    say("");
    write("");
    const ready = (controls: Control[], buttons: string[] = []) => {
      shared.current = values(controls);
      setVals(shared.current);
      setScene({ id, controls, buttons });
      setFailed(false);
    };

    const model = async () => {
      const holder = solid.current;
      if (!holder) return;
      // WebGL no se puede reutilizar tras soltarlo: lienzo nuevo cada vez
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-label", t("3D model of the drone frame. Drag or use the arrow keys to turn it."));
      canvas.setAttribute("role", "img");
      canvas.tabIndex = 0;
      holder.replaceChildren(canvas);
      const m = await import("@/lib/viewer3d");
      if (gone) return;
      const v = await m.open(canvas, "/p/autonomous-uav/frame.mfm");
      if (gone) return v.stop();
      ready(MODEL[id]);
      const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      cutAt.current = id === "bambu" ? v.cutAt : null;
      const top = MODEL.bambu[0].value;
      // la impresion crece sola una vez, hasta que alguien toca el mando
      let printed = quiet ? top : 0;
      if (id === "bambu") {
        v.cutAt(printed / 1160);
        set("layer", printed);
      }
      let [raf, last, hands] = [0, performance.now(), false];
      const hold = () => (hands = true);
      canvas.addEventListener("pointerdown", hold);
      canvas.addEventListener("keydown", hold);
      const spin = (now: number) => {
        if (!hands && !quiet) v.turn(((now - last) / 1000) * 0.35);
        if (id === "bambu" && printed < top) {
          if (shared.current.layer !== printed) printed = top;
          else {
            printed = Math.min(top, Math.round(printed + Math.min(50, now - last) * 0.45));
            v.cutAt(printed / 1160);
            set("layer", printed);
          }
        }
        last = now;
        say(id === "bambu" ? t("Layer {0} of 1160 at 0.2 mm.", shared.current.layer) : t("347 mm between motors, 0.97 kg ready to fly."));
        raf = requestAnimationFrame(spin);
      };
      raf = requestAnimationFrame(spin);
      stop = () => {
        cancelAnimationFrame(raf);
        cutAt.current = null;
        v.stop();
        holder.replaceChildren();
      };
    };

    const drawn = async () => {
      const m = await import("@/lib/scenes");
      if (id === "gazebo") m.giveFlight((await import("@/content/data/flights.json")).default.real);
      const s: Scene = m.SCENES[id];
      const canvas = flat.current;
      const c = canvas?.getContext("2d");
      if (gone || !canvas) return;
      if (!c) throw new Error("sin lienzo");
      ready(s.controls ?? [], s.buttons);
      const env = {
        c, w: 0, h: 0, v: shared.current, say, set, code: write, t,
        still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      };
      const fit = () => {
        const d = Math.min(window.devicePixelRatio || 1, 2);
        env.w = canvas.clientWidth;
        env.h = canvas.clientHeight;
        canvas.width = Math.round(env.w * d);
        canvas.height = Math.round(env.h * d);
        c.setTransform(d, 0, 0, d, 0, 0);
      };
      fit();
      let l = s.start(env);
      live.current = l;
      const size = new ResizeObserver(() => {
        if (Math.abs(canvas.clientWidth - env.w) < 2 && Math.abs(canvas.clientHeight - env.h) < 2) return;
        fit();
        live.current = l = s.start(env);
      });
      size.observe(canvas);
      let [raf, last, time] = [0, performance.now(), 0];
      const loop = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        time += dt;
        env.v = shared.current;
        c.clearRect(0, 0, env.w, env.h);
        l.frame(dt, time);
        raf = requestAnimationFrame(loop);
      };
      const view = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        last = performance.now();
        if (e.isIntersecting) raf = requestAnimationFrame(loop);
      });
      view.observe(canvas);
      stop = () => {
        cancelAnimationFrame(raf);
        view.disconnect();
        size.disconnect();
        live.current = null;
      };
    };

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        (id in MODEL ? model() : drawn()).catch(() => !gone && setFailed(true));
      },
      { rootMargin: "300px 0px" },
    );
    near.observe(box);
    return () => {
      gone = true;
      near.disconnect();
      stop();
    };
  }, [id, t]);

  // El golpe: el nombre cae y saltan chispas.
  useEffect(() => {
    if (!svg.current) return;
    const box = svg.current.parentElement!;
    const name = box.querySelector("h3");
    if (!name || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    name.animate([{ transform: "translateY(-18px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 130, easing: "cubic-bezier(.6,0,1,.6)" });
    const timer = window.setTimeout(() => {
      if (!svg.current) return;
      const b = box.getBoundingClientRect();
      const r = name.getBoundingClientRect();
      sparks(svg.current, r.left - b.left, r.left - b.left + (name.firstElementChild as HTMLElement).offsetWidth, r.bottom - b.top - 4, 0.14, 16);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [id]);

  const spot = useRef({ x: 0.5, y: 0.5 });
  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX - b.left, e.clientY - b.top];
    spot.current = { x: x / b.width, y: y / b.height };
    return [x, y] as const;
  };
  const current = scene?.id === id ? scene : null;

  return (
    <div ref={root} className="banco">
      {isPilot && (
        <div className="mesa claro piloto">
          <h3>
            <span>{tool.name}</span>
          </h3>
          <p className="que">{t(tool.does ?? "")}</p>
          <SticksView />
        </div>
      )}
      <div className="mesa" hidden={isPilot}>
        <div className="lienzo" data-tipo={isModel ? "modelo" : "plano"}>
          <h3>
            <span>{tool.name}</span>
          </h3>
          <p className="que">{t(tool.does ?? "")}</p>
          <div ref={solid} className="solido" hidden={!isModel} />
          <canvas
            ref={flat}
            hidden={isModel}
            tabIndex={0}
            role="img"
            aria-label={`${tool.name}: ${t(tool.does ?? "")} ${t(tool.hint ?? "")}`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              const [x, y] = point(e);
              live.current?.tap?.(x, y);
              if (!live.current?.tap) live.current?.move?.(x, y);
            }}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse" && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              if (id === "gazebo" && !e.buttons) return;
              live.current?.move?.(...point(e));
            }}
            onKeyDown={(e) => {
              const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
              const enter = e.key === "Enter" || e.key === " ";
              if (!d && !enter) return;
              e.preventDefault();
              const s = spot.current;
              if (d) spot.current = { x: Math.min(0.96, Math.max(0.04, s.x + d[0] * 0.05)), y: Math.min(0.94, Math.max(0.1, s.y + d[1] * 0.07)) };
              const [x, y] = [spot.current.x * e.currentTarget.clientWidth, spot.current.y * e.currentTarget.clientHeight];
              if (enter || !live.current?.move) live.current?.tap?.(x, y);
              else live.current.move(x, y);
            }}
          />
          <pre ref={code} aria-hidden="true" />
          <svg ref={svg} aria-hidden="true" />
          {failed && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="fija" src={tool.still!.src} alt={t(tool.still!.alt)} />
              <p className="fallo" role="status">
                {t("Still image. This device cannot run the live demo.")}
              </p>
            </>
          )}
        </div>
        <div className="mandos">
          <p className="pista">{t((failed ? tool.use : tool.hint) ?? "")}</p>
          {current?.controls.map((c) => (
            <label key={c.id} className="regla">
              <span>{t(c.label)}</span>
              <input
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={vals[c.id] ?? c.value}
                style={{ "--v": `${(((vals[c.id] ?? c.value) - c.min) / (c.max - c.min)) * 100}%` } as React.CSSProperties}
                onChange={(e) => {
                  shared.current = { ...shared.current, [c.id]: Number(e.target.value) };
                  setVals(shared.current);
                  if (c.id === "layer") cutAt.current?.(Number(e.target.value) / c.max);
                }}
              />
              <output>
                {n((vals[c.id] ?? c.value).toFixed(decimals(c)))}
                {c.unit && ` ${c.unit}`}
              </output>
            </label>
          ))}
          {current && current.buttons.length > 0 && (
            <div className="botones">
              {current.buttons.map((b) => (
                <button key={b} type="button" className="boton" onClick={() => live.current?.press?.(b)}>
                  {t(b)}
                </button>
              ))}
            </div>
          )}
          <p ref={said} className="dato" />
        </div>
      </div>
    </div>
  );
}
