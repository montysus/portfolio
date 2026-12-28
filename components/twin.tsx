"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { T } from "@/lib/idioma";
import type { Weight } from "@/lib/twin/assembly";
import type { Reading, View } from "@/lib/twin/mission";
import type { Hand } from "@/lib/twin/sticks";

import { Icon } from "./icons";
import { useT } from "./idioma";

type State = "still" | "live" | "failed";

/** Carga la escena 3D solo cuando va a verse; mientras, o si no se puede, queda su imagen fija. */
function useScene<T extends { stop: () => void }>(open: (host: HTMLDivElement) => Promise<T>) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<T | null>(null);
  const [state, setState] = useState<State>("still");
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    setCalm(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        open(el)
          .then((a) => {
            if (gone) return a.stop();
            api.current = a;
            setState("live");
          })
          .catch(() => !gone && setState("failed"));
      },
      { rootMargin: "60% 0px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      api.current?.stop();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { host, api, state, calm };
}

/** Arranca al entrar en pantalla y se para al salir, salvo que la persona lo haya parado. */
function useArrival(host: React.RefObject<HTMLDivElement | null>, live: boolean, start: () => void, halt: () => void) {
  const mine = useRef(false);
  useEffect(() => {
    if (!live || !host.current) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) halt();
        else if (!mine.current) start();
      },
      { threshold: 0.5 },
    );
    seen.observe(host.current);
    return () => seen.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);
  return mine;
}

function Still({ name, alt, w, h }: { name: string; alt: string; w: number; h: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/p/autonomous-uav/${name}.webp`} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
  );
}

type HandleProps = {
  on: boolean;
  ended: boolean;
  bar: React.RefObject<HTMLInputElement | null>;
  max: number;
  what: string;
  onPlay: () => void;
  onSeek: (v: number) => void;
};

function Handle({ on, ended, bar, max, what, onPlay, onSeek }: HandleProps) {
  const { t } = useT();
  return (
    <>
      <button type="button" className="redondo" aria-label={t(on ? "Pause" : ended ? "Replay" : "Play")} onClick={onPlay}>
        <Icon name={on ? "pause" : ended ? "again" : "play"} filled={!on && !ended} />
      </button>
      <input ref={bar} type="range" min={0} max={max} step={0.01} defaultValue={0} aria-label={what} onInput={(e) => onSeek(Number(e.currentTarget.value))} />
    </>
  );
}

const move = (bar: HTMLInputElement | null, t: number, span: number) => {
  if (!bar) return;
  bar.value = String(t);
  bar.style.setProperty("--v", `${(t / span) * 100}%`);
};

/* ---------- la misión ---------- */

const SHAPES: { id: string; name: string; span: number }[] = [
  { id: "square", name: "Square", span: 50.2 },
  { id: "orbit", name: "Orbit", span: 42.8 },
  { id: "eight", name: "Figure eight", span: 63.8 },
  { id: "helix", name: "Helix", span: 51.1 },
];
const VIEWS: { id: View; name: string }[] = [
  { id: "free", name: "Free" },
  { id: "chase", name: "Chase" },
  { id: "top", name: "Top" },
];
const PLACE = ["Front right", "Rear left", "Front left", "Rear right"];
const HOVER = 2.38;

/** `bare`: sin mandos, las cuatro figuras se repiten solas (portada). */
export function MissionView({ bare }: { bare?: boolean }) {
  const { t, n } = useT();
  const bar = useRef<HTMLInputElement>(null);
  const out = useRef<HTMLDListElement>(null);
  const [shape, setShape] = useState("square");
  const [view, setView] = useState<View>("free");
  const [fast, setFast] = useState(true);
  const [on, setOn] = useState(false);
  const [ended, setEnded] = useState(false);

  const tell = useCallback((r: Reading) => {
    setOn(r.playing);
    setEnded(r.ended);
    if (bare) setShape(r.shape);
    move(bar.current, r.t, r.span);
    const q = (k: string) => out.current?.querySelector<HTMLElement>(`[data-k=${k}]`);
    const put = (k: string, v: string) => {
      const el = q(k);
      if (el && el.textContent !== v) el.textContent = v;
    };
    put("error", String(Math.round(r.error * 100)));
    put("height", n(r.height.toFixed(1)));
    put("speed", n(r.speed.toFixed(1)));
    put("tilt", String(Math.round((r.tilt * 180) / Math.PI)));
    r.thrust.forEach((f, i) => q(`m${i}`)?.style.setProperty("--f", (0.5 + (f / HOVER - 1) * 3.2).toFixed(3)));
    put("thrust", n((r.thrust.reduce((a, b) => a + b, 0) / 4).toFixed(1)));
  }, [bare, n]);

  const { host, api, state, calm } = useScene((el) => import("@/lib/twin/mission").then((m) => m.mission(el, tell, t, bare)));
  const live = state === "live";
  const mine = useArrival(host, live && !calm, () => api.current?.play(), () => api.current?.pause());

  return (
    <div className="vuelo3d" data-vivo={live || undefined} data-solo={bare || undefined}>
      {!bare && (
      <div className="opciones" role="group" aria-label={t("Flight")}>
        {SHAPES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={shape === s.id}
            onClick={() => {
              setShape(s.id);
              api.current?.shape(s.id);
              mine.current = false;
              if (!calm) api.current?.play();
            }}
          >
            {t(s.name)}
          </button>
        ))}
      </div>
      )}
      {!bare && (
      <div className="opciones camaras" role="group" aria-label={t("Camera")}>
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view === v.id}
            onClick={() => {
              setView(v.id);
              api.current?.view(v.id);
            }}
          >
            {t(v.name)}
          </button>
        ))}
      </div>
      )}
      <div
        ref={host}
        className="escena3d"
        tabIndex={live ? 0 : -1}
        role="img"
        aria-label={t("The simulated drone flying the mission. The dashed line is the plan, the solid line is what it flew. Drag or use the arrow keys to turn the view.")}
      >
        {!live && <Still name="mission" alt={t("The digital twin over the planned square, with the path it flew next to the plan")} w={1600} h={900} />}
      </div>
      <p className="leyenda">
        <span>{t(SHAPES.find((s) => s.id === shape)!.name)}</span>
        <span>
          <i className="previsto" /> {t("Planned")}
        </span>
        <span>
          <i /> {t("Flown")}
        </span>
      </p>
      {!bare && (
      <div className="manejo" role="group" aria-label={t("Playback")}>
        <Handle
          on={on}
          ended={ended}
          bar={bar}
          max={SHAPES.find((s) => s.id === shape)!.span}
          what={t("Move through the flight")}
          onPlay={() => {
            mine.current = on;
            if (on) api.current?.pause();
            else api.current?.play();
          }}
          onSeek={(v) => {
            mine.current = true;
            api.current?.seek(v);
          }}
        />
        <button
          type="button"
          className="ritmo"
          aria-label={t(fast ? "Playing four times faster. Switch to real time" : "Playing in real time. Switch to four times faster")}
          onClick={() => {
            setFast(!fast);
            api.current?.speed(fast ? 1 : 4);
          }}
        >
          {fast ? "4×" : "1×"}
        </button>
      </div>
      )}
      <dl ref={out} className="lectura">
        <div>
          <dt>{t("Tracking error")}</dt>
          <dd>
            <b data-k="error">0</b> cm
          </dd>
        </div>
        <div>
          <dt>{t("Height")}</dt>
          <dd>
            <b data-k="height">{n("5.0")}</b> m
          </dd>
        </div>
        <div>
          <dt>{t("Speed")}</dt>
          <dd>
            <b data-k="speed">{n("0.0")}</b> m/s
          </dd>
        </div>
        <div>
          <dt>{t("Tilt")}</dt>
          <dd>
            <b data-k="tilt">0</b>°
          </dd>
        </div>
        <div className="motores">
          <dt>{t("Thrust per motor")}</dt>
          <dd>
            <b data-k="thrust">{n("2.4")}</b> N
            <span>
              {PLACE.map((p, i) => (
                <i key={p} data-k={`m${i}`} title={t(p)} />
              ))}
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------- del dron real al gemelo ---------- */

const TOLD: { text: string; plus?: string }[] = [
  { text: "Carbon frame", plus: "229 g" },
  { text: "Flight controller, power and wiring", plus: "+135 g" },
  { text: "Printed cage", plus: "+50 g" },
  { text: "Onboard computer", plus: "+50 g" },
  { text: "GPS and radio link", plus: "+57 g" },
  { text: "Four motors and propellers", plus: "+132 g" },
  { text: "Landing gear", plus: "+117 g" },
  { text: "Battery", plus: "+200 g" },
  { text: "The same mesh, now in the simulator." },
  { text: "Same weight, same inertia, same motor positions. Ready to fly." },
];
const LENGTH = 13.46;

export function AssemblyView({ children }: { children: React.ReactNode }) {
  const { t, n } = useT();
  const bar = useRef<HTMLInputElement>(null);
  const kilos = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [ended, setEnded] = useState(false);
  const [step, setStep] = useState(0);
  const tell = useCallback((r: Weight) => {
    setOn(r.playing);
    setEnded(r.ended);
    setStep(r.step);
    move(bar.current, r.t, LENGTH);
    if (kilos.current) kilos.current.textContent = n((r.grams / 1000).toFixed(2));
  }, [n]);
  const { host, api, state, calm } = useScene((el) =>
    import("@/lib/twin/assembly").then(async (m) => {
      const a = await m.assembly(el, tell);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) a.seek(m.SWEEP + 1.1);
      return a;
    }),
  );
  const live = state === "live";
  const mine = useArrival(host, live && !calm, () => api.current?.play(), () => api.current?.pause());
  const told = TOLD[live ? step : TOLD.length - 1];
  return (
    <div className="muestra montaje" data-vivo={live || undefined}>
      <div className="dicho">{children}</div>
      <div
        ref={host}
        className="toma escena3d"
        tabIndex={live ? 0 : -1}
        role="img"
        aria-label={t("The parts of the drone coming together, then turning into its digital twin. Drag or use the arrow keys to turn the view.")}
      >
        {!live && <Still name="assembly3d" alt={t("The drone of the project with its parts apart")} w={1200} h={1094} />}
      </div>
      <div className="manejo" role="group" aria-label={t("Animation controls")}>
        <Handle
          on={on}
          ended={ended}
          bar={bar}
          max={LENGTH}
          what={t("Move through the assembly")}
          onPlay={() => {
            mine.current = on;
            if (on) api.current?.pause();
            else api.current?.play();
          }}
          onSeek={(v) => {
            mine.current = true;
            api.current?.seek(v);
          }}
        />
      </div>
      <p className="peso">
        <strong>
          <b ref={kilos}>{n("0.97")}</b> kg
        </strong>
        <span>
          {t(told.text)}
          {told.plus && <em> {told.plus}</em>}
        </span>
      </p>
    </div>
  );
}

/* ---------- mandos y motores ---------- */

/** «Rear right pushes harder, so the drone leans back.»: cada parte se traduce por su lado. */
const lean = (s: string, t: T) => {
  const m = s.match(/^(.*) harder, so the drone leans (.*)\.$/);
  if (m) return t("{0} harder, so the drone leans {1}.", t(m[1]), t(m[2]));
  const f = s.match(/^(The four level out to hold the lean, and it flies) (.*)\.$/);
  return f ? t("The four level out to hold the lean, and it flies {0}.", t(f[2])) : t(s);
};

type PadProps = {
  label: string;
  names: string[];
  dot: React.RefObject<HTMLElement | null>;
  onMove: (x: number, y: number, held: boolean) => void;
};

function Pad({ label, names, dot, onMove }: PadProps) {
  const { t } = useT();
  const keys = useRef(new Set<string>());
  const read = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (((e.clientX - r.left) / r.width) * 2 - 1) / 0.8;
    const y = (1 - ((e.clientY - r.top) / r.height) * 2) / 0.8;
    const d = Math.max(1, Math.hypot(x, y));
    onMove(x / d, y / d, true);
  };
  const press = () => {
    const n = (a: string) => (keys.current.has(a) ? 0.85 : 0);
    onMove(n("ArrowRight") - n("ArrowLeft"), n("ArrowUp") - n("ArrowDown"), keys.current.size > 0);
  };
  return (
    <div className="palanca">
      <div
        className="plato"
        tabIndex={0}
        role="group"
        aria-label={t("{0} stick. Drag it, or use the arrow keys.", t(label))}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          read(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) read(e);
        }}
        onPointerUp={() => onMove(0, 0, false)}
        onPointerCancel={() => onMove(0, 0, false)}
        onKeyDown={(e) => {
          if (!e.key.startsWith("Arrow")) return;
          e.preventDefault();
          keys.current.add(e.key);
          press();
        }}
        onKeyUp={(e) => {
          if (keys.current.delete(e.key)) press();
        }}
        onBlur={() => {
          if (!keys.current.size) return;
          keys.current.clear();
          press();
        }}
      >
        {names.map((x) => (
          <small key={x}>{t(x)}</small>
        ))}
        <i ref={dot} />
      </div>
      <p>{t(label)}</p>
    </div>
  );
}

export function SticksView() {
  const { t } = useT();
  const left = useRef<HTMLElement>(null);
  const right = useRef<HTMLElement>(null);
  const [say, setSay] = useState("Rear right pushes harder, so the drone leans forward and left.");
  const tell = useCallback((h: Hand) => {
    setSay(h.say);
    const put = (el: HTMLElement | null, x: number, y: number) => {
      if (el) el.style.transform = `translate(calc(var(--r) * ${x.toFixed(3)}), calc(var(--r) * ${(-y).toFixed(3)}))`;
    };
    put(left.current, h.sticks.yaw, h.sticks.climb);
    put(right.current, h.sticks.roll, h.sticks.pitch);
  }, []);
  const { host, api, state } = useScene((el) => import("@/lib/twin/sticks").then((m) => m.sticks(el, tell)));
  const live = state === "live";
  return (
    <div className="pilotar" data-vivo={live || undefined}>
      <p className="frase">{lean(say, t)}</p>
      <div
        ref={host}
        className="escena3d"
        tabIndex={live ? 0 : -1}
        role="img"
        aria-label={t("The drone in 3D. An arrow over each motor shows how hard it pushes. Drag or use the arrow keys to turn the view.")}
      >
        {!live && <Still name="sticks" alt={t("The drone leaning forward and left, with a longer thrust arrow on its rear right motor")} w={1600} h={1000} />}
      </div>
      <Pad label="Throttle and yaw" names={["Up", "Down", "Turn left", "Turn right"]} dot={left} onMove={(x, y, held) => api.current?.set({ yaw: x, climb: y }, held)} />
      <Pad label="Pitch and roll" names={["Forward", "Back", "Left", "Right"]} dot={right} onMove={(x, y, held) => api.current?.set({ roll: x, pitch: y }, held)} />
    </div>
  );
}
