"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "./icons";
import { useT } from "./idioma";

export type Step = { at: number; value?: string; text: string };
/** Rótulo de una pieza: aparece solo mientras manda en la escena. Todo en % de la imagen. */
export type Label = { from: number; to: number; text: string; part: [number, number]; at: [number, number]; left?: boolean };

const NARROW = "(max-width: 800px)";

/**
 * Animación con mandos: empieza sola al llegar, se para, se repite y se recorre hacia delante y hacia atrás.
 * Sin JavaScript o con «reducir movimiento» queda la imagen fija con todos los pasos escritos.
 */
export function Player({
  src,
  small,
  poster,
  posterSmall,
  width,
  height,
  duration,
  alt,
  steps,
  one,
  labels,
  first,
  name,
  children,
}: {
  src: string;
  small?: string;
  poster: string;
  posterSmall?: string;
  width: number;
  height: number;
  /** Segundos: la barra se puede usar antes de que llegue el video. */
  duration: number;
  alt: string;
  steps?: Step[];
  /** Los pasos salen de uno en uno (relato); si no, se van sumando (cifras). */
  one?: boolean;
  labels?: Label[];
  /** Es lo primero de la pagina: el poster va delante y el video espera a que este pintada. */
  first?: boolean;
  /** Que se repite, para el boton: «Drop again». */
  name?: string;
  children?: React.ReactNode;
}) {
  const { t } = useT();
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLInputElement>(null);
  const goal = useRef<number | null>(null); // adonde quiere ir la barra mientras el video aun busca
  const mine = useRef(false); // lo paro la persona: no se arranca solo
  const [live, setLive] = useState(false);
  const [on, setOn] = useState(false);
  const [ended, setEnded] = useState(false);
  const [covered, setCovered] = useState(false);
  const [step, setStep] = useState(-1);
  const [shown, setShown] = useState("");

  const paint = (t: number) => {
    if (bar.current) {
      bar.current.value = String(t);
      bar.current.style.setProperty("--v", `${(t / duration) * 100}%`);
    }
    if (steps) setStep(steps.findLastIndex((s) => t >= s.at));
    if (labels) setShown(labels.map((l, i) => (t >= l.from && t < l.to ? i : "")).join(","));
  };

  const load = () => {
    const el = ref.current;
    if (el && !el.src) {
      el.src = small && window.matchMedia(NARROW).matches ? small : src;
      el.preload = "auto";
      el.load();
    }
    return el;
  };
  const play = () => {
    const el = load();
    if (!el) return;
    if (el.ended) el.currentTime = 0;
    el.play().catch(() => {});
  };
  const seek = (t: number) => {
    const el = load();
    if (!el) return;
    el.pause();
    setEnded(false);
    paint(t);
    if (el.seeking || el.readyState < 1) goal.current = t;
    else el.currentTime = t;
  };

  useEffect(() => {
    const el = ref.current;
    const area = box.current;
    if (!el || !area) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    setLive(true);
    paint(0);
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    let timer = 0;
    let raf = 0;
    const tick = () => {
      if (!el.paused) paint(el.currentTime);
      raf = requestAnimationFrame(tick);
    };
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || saver) return;
        near.disconnect();
        const go = () => (timer = window.setTimeout(load, first ? 900 : 0));
        if (document.readyState === "complete") go();
        else window.addEventListener("load", go, { once: true });
      },
      { rootMargin: "80% 0px" },
    );
    let inside = false;
    const start = () => {
      if (inside && !mine.current && el.paused && !el.ended && el.readyState >= 3) el.play().catch(() => {});
    };
    const seen = new IntersectionObserver(
      ([e]) => {
        inside = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (inside) {
          raf = requestAnimationFrame(tick);
          start();
        } else if (!el.paused) el.pause();
      },
      { threshold: 0.5 },
    );
    el.addEventListener("canplaythrough", start);
    near.observe(area);
    seen.observe(area);
    return () => {
      near.disconnect();
      seen.disconnect();
      el.removeEventListener("canplaythrough", start);
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = shown.split(",");
  return (
    <div className="muestra" data-vivo={live || undefined}>
      {children}
      <div ref={box} className="toma" style={{ aspectRatio: `${width} / ${height}` }} data-tapado={covered || undefined}>
          <picture>
            {posterSmall && <source media={NARROW} srcSet={posterSmall} />}
            <img src={poster} alt={alt} width={width} height={height} loading={first ? undefined : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" />
          </picture>
          <video
            ref={ref}
            muted
            playsInline
            preload="none"
            width={width}
            height={height}
            aria-hidden="true"
            tabIndex={-1}
            onPlay={() => {
              setOn(true);
              setEnded(false);
            }}
            onPlaying={() => setCovered(true)}
            onPause={() => setOn(false)}
            onEnded={() => {
              setOn(false);
              setEnded(true);
              paint(duration);
            }}
            onLoadedMetadata={(e) => {
              if (goal.current !== null) e.currentTarget.currentTime = goal.current;
              goal.current = null;
            }}
            onSeeked={(e) => {
              if (e.currentTarget.currentTime > 0) setCovered(true);
              if (goal.current !== null) e.currentTarget.currentTime = goal.current;
              goal.current = null;
            }}
          />
          {labels && (
            <div className="rotulos" aria-hidden="true">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                {["orla", ""].map((c) =>
                  labels.map((l, i) => (
                    <path key={c + l.text} className={c} data-ya={visible.includes(String(i)) || undefined} d={`M${l.at[0]} ${l.at[1]}L${l.part[0]} ${l.part[1]}`} />
                  )),
                )}
              </svg>
              {labels.map((l, i) => (
                <span key={l.text} data-ya={visible.includes(String(i)) || undefined}>
                  <i style={{ left: `${l.part[0]}%`, top: `${l.part[1]}%` }} />
                  <b style={l.left ? { right: `${100 - l.at[0]}%`, top: `${l.at[1]}%` } : { left: `${l.at[0]}%`, top: `${l.at[1]}%` }}>{l.text}</b>
                </span>
              ))}
            </div>
          )}
      </div>
      <div className="manejo" role="group" aria-label={t("Animation controls")}>
          <button
            type="button"
            className="redondo"
            aria-label={on ? t("Pause") : ended ? (name ?? t("Replay")) : t("Play")}
            onClick={() => {
              mine.current = on;
              if (on) ref.current?.pause();
              else play();
            }}
          >
            <Icon name={on ? "pause" : ended ? "again" : "play"} filled={!on && !ended} />
          </button>
          <input
            ref={bar}
            type="range"
            min={0}
            max={duration}
            step={0.01}
            defaultValue={0}
            aria-label={t("Move through the animation")}
            onInput={(e) => {
              mine.current = true;
              seek(Number(e.currentTarget.value));
            }}
          />
      </div>
      {steps && (
        <ol className={one ? "relato" : "gestos"}>
          {steps.map((s, i) => (
            <li key={s.text} data-ya={(one ? i === Math.max(step, 0) : i <= step) || undefined}>
              {s.value && <strong>{s.value}</strong>}
              <span>{s.text}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}