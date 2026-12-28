/**
 * Escenas del banco de herramientas: dibujos pequeños que responden al dedo, al ratón y al teclado.
 * Son modelos simplificados; donde hay datos reales del dron, se usan esos.
 */
import type { T } from "./idioma";

export type Control = { id: string; label: string; min: number; max: number; step: number; value: number; unit?: string };
export type Env = {
  /** Traduce. */
  t: T;
  c: CanvasRenderingContext2D;
  w: number;
  h: number;
  v: Record<string, number>;
  still: boolean;
  say: (text: string) => void;
  /** Mueve un mando desde la escena. */
  set: (id: string, value: number) => void;
  code: (text: string) => void;
};
export type Live = {
  frame: (dt: number, t: number) => void;
  tap?: (x: number, y: number) => void;
  move?: (x: number, y: number) => void;
  press?: (id: string) => void;
};
export type Scene = { controls?: Control[]; buttons?: string[]; start: (e: Env) => Live };

const INK = "#fafafa";
const MID = "#8a8a8a";
const DIM = "#3a3a3a";
const TAU = Math.PI * 2;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

const line = (e: Env, pts: number[][], color = INK, width = 1.5, dash: number[] = []) => {
  const { c } = e;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineWidth = width;
  c.setLineDash(dash);
  c.stroke();
  c.setLineDash([]);
};
const ring = (e: Env, x: number, y: number, r: number, color = INK, width = 1.5, fill?: string) => {
  const { c } = e;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
};
const word = (e: Env, s: string, x: number, y: number, color = MID, align: CanvasTextAlign = "left", size = 13) => {
  const { c } = e;
  c.font = `500 ${size}px ${getComputedStyle(document.body).fontFamily}`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(s, x, y);
};
const grid = (e: Env, step = 40) => {
  for (let x = (e.w / 2) % step; x < e.w; x += step) line(e, [[x, 0], [x, e.h]], "#191919", 1);
  for (let y = (e.h / 2) % step; y < e.h; y += step) line(e, [[0, y], [e.w, y]], "#191919", 1);
};
const drone = (e: Env, x: number, y: number, s: number, yaw: number, spin: number) => {
  const { c } = e;
  c.save();
  c.translate(x, y);
  c.rotate(yaw);
  for (const [i, a] of [0.785, 2.356, 3.927, 5.498].entries()) {
    const [px, py] = [Math.cos(a) * s, Math.sin(a) * s];
    line(e, [[0, 0], [px, py]], INK, s * 0.14);
    ring(e, px, py, s * 0.42, MID, 1);
    const b = spin * (i % 2 ? 1 : -1);
    line(e, [[px - Math.cos(b) * s * 0.4, py - Math.sin(b) * s * 0.4], [px + Math.cos(b) * s * 0.4, py + Math.sin(b) * s * 0.4]], INK, 1.5);
  }
  c.fillStyle = INK;
  c.beginPath();
  c.roundRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56, s * 0.1);
  c.fill();
  c.restore();
};

/** Vuelo en planta con los límites reales del dron: 2 m/s y 1,5 m/s². */
const flier = (x: number, y: number) => {
  const p = { x, y, vx: 0, vy: 0 };
  return {
    p,
    to(tx: number, ty: number, px: number, dt: number) {
      const [vmax, amax] = [2 * px, 1.5 * px];
      const [dx, dy] = [tx - p.x, ty - p.y];
      const d = Math.hypot(dx, dy) || 1e-6;
      const v = Math.min(vmax, Math.sqrt(1.2 * amax * d), d * 3);
      const [ax, ay] = [(dx / d) * v - p.vx, (dy / d) * v - p.vy];
      const k = Math.min(1, (amax * dt) / (Math.hypot(ax, ay) || 1));
      p.vx += ax * k;
      p.vy += ay * k;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      return d / px;
    },
  };
};

const autocad: Scene = {
  start: (e) => {
    let diagonal = 347;
    const scale = () => Math.min(e.w, e.h) / (e.w > 620 ? 470 : 500);
    const midY = () => e.h / 2 + (e.w > 620 ? 0 : 28);
    const size = (x: number, y: number) => {
      diagonal = clamp((Math.hypot(x - e.w / 2, y - midY()) / scale()) * 2, 220, 420);
    };
    return {
      move: size,
      frame() {
        const k = scale();
        const [cx, cy] = [e.w / 2, midY()];
        const s = (diagonal / 2 / Math.SQRT2) * k;
        grid(e, 24);
        const m = [[-s, -s], [s, -s], [s, s], [-s, s]];
        line(e, [[cx - s * 1.5, cy], [cx + s * 1.5, cy]], DIM, 1, [12, 4, 2, 4]);
        line(e, [[cx, cy - s * 1.5], [cx, cy + s * 1.5]], DIM, 1, [12, 4, 2, 4]);
        for (const [x, y] of m) {
          line(e, [[cx, cy], [cx + x, cy + y]], INK, 9 * k + 2);
          line(e, [[cx, cy], [cx + x, cy + y]], "#101010", 9 * k);
          ring(e, cx + x, cy + y, 14 * k, INK, 1.5, "#101010");
          ring(e, cx + x, cy + y, 3, INK, 0, INK);
        }
        const q = 62.5 * k * 0.72;
        e.c.beginPath();
        e.c.roundRect(cx - q, cy - q, q * 2, q * 2, 8 * k);
        e.c.fillStyle = "#101010";
        e.c.fill();
        e.c.strokeStyle = INK;
        e.c.stroke();
        // cota de lado
        const yb = cy + s + 34;
        for (const x of [cx - s, cx + s]) line(e, [[x, cy + s + 18 * k], [x, yb + 6]], MID, 1);
        line(e, [[cx - s, yb], [cx + s, yb]], MID, 1);
        for (const x of [cx - s, cx + s]) line(e, [[x - 4, yb + 4], [x + 4, yb - 4]], INK, 1.5);
        const side = Math.round(diagonal / Math.SQRT2);
        e.c.fillStyle = "#101010";
        e.c.fillRect(cx - 28, yb - 9, 56, 18);
        word(e, String(side), cx, yb, INK, "center", 14);
        // cota diagonal
        e.c.save();
        e.c.translate(cx, cy);
        e.c.rotate(-Math.PI / 4);
        const [r, off] = [s * Math.SQRT2, -q * 1.1 - 26];
        for (const x of [-r, r]) line(e, [[x, -16 * k], [x, off - 6]], MID, 1);
        line(e, [[-r, off], [r, off]], MID, 1);
        for (const x of [-r, r]) line(e, [[x - 4, off + 4], [x + 4, off - 4]], INK, 1.5);
        e.c.fillStyle = "#101010";
        e.c.fillRect(-r * 0.55 - 28, off - 9, 56, 18);
        word(e, String(Math.round(diagonal)), -r * 0.55, off, INK, "center", 14);
        e.c.restore();
        e.say(e.t("Motor to motor {0} mm. The autonomous UAV is 347 mm.", Math.round(diagonal)));
      },
    };
  },
};

const matlab: Scene = {
  controls: [
    { id: "kp", label: "P", min: 1, max: 40, step: 0.5, value: 14 },
    { id: "ki", label: "I", min: 0, max: 20, step: 0.5, value: 0.5 },
    { id: "kd", label: "D", min: 0, max: 20, step: 0.25, value: 7 },
  ],
  start: (e) => {
    let shown = 0;
    let last = "";
    return {
      frame(dt) {
        const key = `${e.v.kp}/${e.v.ki}/${e.v.kd}`;
        if (key !== last) shown = e.still ? 1 : 0.02;
        last = key;
        shown = Math.min(1, shown + dt / 1.1);
        // altura de un dron de 0,97 kg con empuje entre 0 y 37,3 N
        const [m, g, T, n] = [0.97, 9.81, 6, 720];
        let [z, v, i, top, settled] = [0, 0, 0, 0, 0];
        const out: number[] = [];
        for (let k = 0; k <= n; k++) {
          const err = 1 - z;
          i = clamp(i + (err * T) / n, -2, 2);
          const u = clamp(m * g + e.v.kp * err + e.v.ki * i - e.v.kd * v, 0, 37.3);
          v += ((u / m - g) * T) / n;
          z += (v * T) / n;
          out.push(z);
          top = Math.max(top, z);
          if (Math.abs(z - 1) > 0.02) settled = (k * T) / n;
        }
        const [l, r, t, b] = [48, e.w - 20, 72, e.h - 40];
        const X = (k: number) => l + ((r - l) * k) / n;
        const Y = (q: number) => b - ((b - t) * q) / 1.9;
        for (let q = 0; q <= 1.75; q += 0.5) {
          line(e, [[l, Y(q)], [r, Y(q)]], "#1f1f1f", 1);
          word(e, e.t("{0} m", q.toFixed(1)), l - 8, Y(q), MID, "right", 12);
        }
        for (let s = 0; s <= T; s += 1) word(e, `${s} s`, X((s * n) / T), b + 18, MID, "center", 12);
        line(e, [[l, Y(1)], [r, Y(1)]], MID, 1, [5, 5]);
        const upto = Math.round(n * shown);
        line(e, out.slice(0, upto + 1).map((q, k) => [X(k), Y(clamp(q, -0.1, 1.9))]), INK, 2.5);
        ring(e, X(upto), Y(clamp(out[upto], -0.1, 1.9)), 5, INK, 0, INK);
        const over = Math.max(0, Math.round((top - 1) * 100));
        e.say(settled > T - 0.1 ? e.t("Overshoot {0} %. Not settled after 6 s.", over) : e.t("Overshoot {0} %. Settled in {1} s.", over, settled.toFixed(1)));
      },
    };
  },
};

const px4: Scene = {
  start: (e) => {
    const f = flier(e.w * 0.22, e.h * 0.66);
    let [tx, ty] = [e.w * 0.7, e.h * 0.42];
    const trail: number[][] = [];
    let yaw = 0;
    const go = (x: number, y: number) => ([tx, ty] = [x, y]);
    return {
      tap: go,
      frame(dt, t) {
        const px = Math.min(e.w, e.h) / 7; // un metro
        grid(e, px);
        const left = f.to(tx, ty, px, dt);
        const v = Math.hypot(f.p.vx, f.p.vy) / px;
        if (v > 0.05) yaw += Math.atan2(Math.sin(Math.atan2(f.p.vy, f.p.vx) - yaw), Math.cos(Math.atan2(f.p.vy, f.p.vx) - yaw)) * Math.min(1, dt * 4);
        if (!trail.length || Math.hypot(trail.at(-1)![0] - f.p.x, trail.at(-1)![1] - f.p.y) > 4) trail.push([f.p.x, f.p.y]);
        if (trail.length > 260) trail.shift();
        if (left > 0.05) line(e, [[f.p.x, f.p.y], [tx, ty]], MID, 1, [4, 6]);
        line(e, trail, MID, 2);
        ring(e, tx, ty, 10, INK, 1.5);
        ring(e, tx, ty, 2.5, INK, 0, INK);
        drone(e, f.p.x, f.p.y, Math.max(20, px * 0.36), yaw, e.still ? 0 : t * 26);
        e.say(left > 0.05 ? e.t("{0} m to go at {1} m/s. Limits: 2 m/s, 1.5 m/s².", left.toFixed(1), v.toFixed(1)) : e.t("Holding position. Pick another point."));
      },
    };
  },
};

const ardupilot: Scene = {
  buttons: ["Return to launch", "Clear"],
  start: (e) => {
    const home = [e.w * 0.16, e.h * 0.78];
    let list = [[e.w * 0.34, e.h * 0.4], [e.w * 0.62, e.h * 0.36], [e.w * 0.82, e.h * 0.68]];
    const f = flier(home[0], home[1]);
    let at = 0;
    let back = false;
    let yaw = 0;
    return {
      tap(x, y) {
        if (back) [back, list, at] = [false, [], 0];
        list.push([x, y]);
        if (list.length > 12) list.shift();
      },
      press(id) {
        if (id === "Clear") [list, at, back] = [[], 0, false];
        else back = true;
      },
      frame(dt, t) {
        const px = Math.min(e.w, e.h) / 7;
        grid(e, px);
        const goal = back ? home : (list[Math.min(at, list.length - 1)] ?? [f.p.x, f.p.y]);
        const left = f.to(goal[0], goal[1], px, dt * 1.6);
        if (!back && left < 0.12 && at < list.length - 1) at++;
        const v = Math.hypot(f.p.vx, f.p.vy);
        if (v > 2) yaw += Math.sin(Math.atan2(f.p.vy, f.p.vx) - yaw) * Math.min(1, dt * 5);
        line(e, [home, ...list], DIM, 2);
        ring(e, home[0], home[1], 13, MID, 1.5, "#101010");
        word(e, "H", home[0], home[1] + 1, INK, "center", 13);
        list.forEach(([x, y], i) => {
          const done = i < at || (i === at && left < 0.12);
          ring(e, x, y, 14, INK, 1.5, done ? INK : "#101010");
          word(e, String(i + 1), x, y + 1, done ? "#0a0a0a" : INK, "center", 13);
        });
        if (back) line(e, [[f.p.x, f.p.y], home], INK, 1, [4, 6]);
        drone(e, f.p.x, f.p.y, Math.max(20, px * 0.34), yaw, e.still ? 0 : t * 26);
        e.say(back ? e.t(left < 0.1 ? "Home." : "Returning to launch.") : list.length ? e.t("Waypoint {0} of {1}.", Math.min(at + 1, list.length), list.length) : e.t("Tap to add the first waypoint."));
      },
    };
  },
};

const mavlink: Scene = {
  buttons: ["Arm", "Take off", "Land"],
  start: (e) => {
    let [z, goal, armed, beat] = [0, 0, false, 0];
    const log: { s: string; mine: boolean }[] = [];
    const add = (s: string, mine: boolean) => {
      log.push({ s, mine });
      if (log.length > 40) log.shift();
    };
    add("HEARTBEAT  standby", false);
    return {
      press(id) {
        if (id === "Arm") {
          add("COMMAND_LONG  ARM_DISARM 1", true);
          armed = true;
          add("COMMAND_ACK  accepted", false);
        }
        if (id === "Take off") {
          add("COMMAND_LONG  NAV_TAKEOFF", true);
          add(armed ? "COMMAND_ACK  accepted" : "COMMAND_ACK  denied, arm first", false);
          if (armed) goal = 1;
        }
        if (id === "Land") {
          add("COMMAND_LONG  NAV_LAND", true);
          add(armed ? "COMMAND_ACK  accepted" : "COMMAND_ACK  denied, not flying", false);
          goal = 0;
        }
      },
      frame(dt, t) {
        z += clamp(goal - z, -dt * 0.45, dt * 0.45);
        if (armed && goal === 0 && z < 0.001 && log.at(-1)?.s.includes("ALTITUDE")) {
          armed = false;
          add("HEARTBEAT  disarmed", false);
        }
        beat += dt;
        if (beat > 0.8 && !e.still) {
          beat = 0;
          if (goal !== z) add(`ALTITUDE  ${(z * 5).toFixed(1)} m`, false);
        }
        const wide = e.w > 620;
        const gx = wide ? e.w * 0.24 : e.w * 0.18;
        const [ground, sky] = [e.h - 48, 110];
        line(e, [[wide ? 40 : 14, ground], [gx * 2 - (wide ? 40 : 14), ground]], DIM, 2);
        const y = ground - 26 - z * (ground - 26 - sky);
        line(e, [[gx, ground], [gx, y]], DIM, 1, [3, 5]);
        const s = wide ? 44 : 26;
        line(e, [[gx - s, y], [gx + s, y]], INK, 5);
        line(e, [[gx - s * 0.5, y + 22], [gx - s * 0.3, y], [gx + s * 0.3, y], [gx + s * 0.5, y + 22]], MID, 3);
        for (const d of [-1, 1]) {
          const k = armed && !e.still ? Math.cos(t * 40) : 1;
          line(e, [[gx + d * s - s * 0.42 * k, y - 8], [gx + d * s + s * 0.42 * k, y - 8]], INK, 2);
        }
        const x = wide ? e.w * 0.5 : e.w * 0.33;
        const rows = Math.floor((e.h - 150) / 26);
        log.slice(-rows).forEach((m, i, a) => {
          const o = i === a.length - 1 ? INK : m.mine ? "#c9c9c9" : MID;
          word(e, m.mine ? ">" : "<", x, 100 + i * 26, o, "left", wide ? 15 : 12);
          word(e, m.s, x + 18, 100 + i * 26, o, "left", wide ? 15 : 12);
        });
        e.say(armed ? (z > 0.01 ? e.t("Flying at {0} m.", (z * 5).toFixed(1)) : e.t("Armed.")) : e.t("On the ground. Arm it first."));
      },
    };
  },
};

/** Vista en perspectiva simple: norte, este y altura a la pantalla. */
const iso = (e: Env, yaw: number, k: number, ox = 0, oy = 0, lift = 1) => (x: number, y: number, z: number) => {
  const [a, b] = [x * Math.cos(yaw) - y * Math.sin(yaw), x * Math.sin(yaw) + y * Math.cos(yaw)];
  return [e.w / 2 + ox + a * k, e.h * 0.62 + oy + b * k * 0.42 - z * k * lift];
};

export type Flight = number[][];
let flight: Flight | null = null;
export const giveFlight = (f: Flight) => (flight = f);

const gazebo: Scene = {
  controls: [{ id: "t", label: "Time", min: 0, max: 272, step: 0.5, value: 24, unit: "s" }],
  start: (e) => {
    let [clock, yaw, last] = [-1, 0.6, 0];
    let grab: number | null = null;
    return {
      move(x) {
        if (grab !== null) yaw += (x - grab) * 0.006;
        grab = x;
      },
      tap(x) {
        grab = x;
      },
      frame(dt) {
        if (!flight) return;
        if (clock < 0 || e.v.t !== last) clock = e.v.t;
        else if (!e.still) clock = (clock + dt * 6) % 272;
        const mark = Math.round(clock * 2) / 2;
        if (mark !== e.v.t) e.set("t", mark);
        last = mark;
        const xs = flight.map((p) => p[1]);
        const ys = flight.map((p) => p[2]);
        const [mx, my] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
        const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
        const at = iso(e, yaw, (Math.min(e.w, e.h * 1.7) * 0.72) / span, 0, 20, 1.6);
        const half = Math.ceil(span / 10) * 5 + 5;
        for (let g = -half; g <= half; g += 5) {
          line(e, [at(g, -half, 0), at(g, half, 0)], "#1b1b1b", 1);
          line(e, [at(-half, g, 0), at(half, g, 0)], "#1b1b1b", 1);
        }
        const real = flight.map((p) => at(p[1] - mx, p[2] - my, p[3]));
        const twin = flight.map((p) => at(p[4] - mx, p[5] - my, p[6]));
        const i = clamp(Math.round(clock * 2), 0, flight.length - 1);
        line(e, real, "#6a6a6a", 1.5);
        line(e, real.slice(0, i + 1), INK, 2.5);
        line(e, twin.slice(0, i + 1), "#9a9a9a", 2, [2, 5]);
        const p = flight[i];
        const foot = at(p[1] - mx, p[2] - my, 0);
        line(e, [foot, real[i]], DIM, 1);
        ring(e, foot[0], foot[1], 3, DIM, 0, DIM);
        ring(e, twin[i][0], twin[i][1], 9, INK, 1.5);
        ring(e, real[i][0], real[i][1], 5, INK, 0, INK);
        const gap = Math.hypot(p[1] - p[4], p[2] - p[5], p[3] - p[6]);
        e.say(e.t("Height {0} m. Twin {1} cm away.", Math.max(0, p[3]).toFixed(1), Math.round(gap * 100)));
      },
    };
  },
};

const ros2: Scene = {
  start: (e) => {
    let [x, y, tx, ty] = [0.3, 0.62, 0.42, 0.55];
    const walls = [
      [[0.04, 0.23], [0.96, 0.23], [0.96, 0.95], [0.04, 0.95], [0.04, 0.23]],
      [[0.56, 0.23], [0.56, 0.48]],
      [[0.2, 0.4], [0.32, 0.4], [0.32, 0.52], [0.2, 0.52], [0.2, 0.4]],
      [[0.7, 0.62], [0.84, 0.62], [0.84, 0.78], [0.7, 0.78], [0.7, 0.62]],
    ];
    const move = (px: number, py: number) => ([tx, ty] = [clamp(px / e.w, 0.07, 0.93), clamp(py / e.h, 0.28, 0.91)]);
    return {
      move,
      frame(dt, t) {
        x += (tx - x) * Math.min(1, dt * 5);
        y += (ty - y) * Math.min(1, dt * 5);
        const segs = walls.flatMap((w) => w.slice(1).map((b, i) => [w[i][0] * e.w, w[i][1] * e.h, b[0] * e.w, b[1] * e.h]));
        const [ox, oy] = [x * e.w, y * e.h];
        const n = 180;
        const hits: number[][] = [];
        let near = 1e9;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU;
          const [dx, dy] = [Math.cos(a), Math.sin(a)];
          let best = 1e9;
          for (const [x1, y1, x2, y2] of segs) {
            const [sx, sy] = [x2 - x1, y2 - y1];
            const den = dx * sy - dy * sx;
            if (Math.abs(den) < 1e-9) continue;
            const k = ((x1 - ox) * sy - (y1 - oy) * sx) / den;
            const u = ((x1 - ox) * dy - (y1 - oy) * dx) / den;
            if (k > 0 && u >= 0 && u <= 1 && k < best) best = k;
          }
          near = Math.min(near, best);
          hits.push([ox + dx * best, oy + dy * best]);
        }
        const beam = e.still ? 0 : Math.floor((t * 90) % n);
        hits.forEach((h, i) => {
          if (i % 3 === 0) line(e, [[ox, oy], h], "#1e1e1e", 1);
          ring(e, h[0], h[1], 1.8, INK, 0, INK);
        });
        line(e, [[ox, oy], hits[beam]], MID, 1.5);
        drone(e, ox, oy, 17, 0.4, e.still ? 0 : t * 26);
        e.say(e.t("/scan  {0} points, nearest obstacle {1} m.", n, (near / (e.w / 12)).toFixed(1)));
      },
    };
  },
};

const python: Scene = {
  controls: [
    { id: "altura", label: "Height", min: 2, max: 10, step: 0.5, value: 5, unit: "m" },
    { id: "v_max", label: "Top speed", min: 0.5, max: 4, step: 0.1, value: 2, unit: "m/s" },
    { id: "escala", label: "Scale", min: 0.5, max: 1.5, step: 0.05, value: 1 },
  ],
  start: (e) => {
    let clock = 0;
    const N = 60;
    return {
      frame(dt) {
        const { altura, v_max, escala } = e.v;
        const S = 4 * escala;
        type P = [number, number, number];
        const legs: P[][] = [];
        const add = (f: (u: number) => P) => legs.push(Array.from({ length: N + 1 }, (_, i) => f(i / N)));
        const mix = (a: P, b: P) => (u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
        const c: P[] = [[S, S, altura], [-S, S, altura], [-S, -S, altura], [S, -S, altura]];
        add(mix([0, 0, altura], c[0]));
        for (let i = 0; i < 4; i++) add(mix(c[i], c[(i + 1) % 4]));
        add(mix(c[0], [S, 0, altura]));
        add((u) => [S * Math.cos(u * TAU), S * Math.sin(u * TAU), altura]);
        add(mix([S, 0, altura], [0, 0, altura]));
        add((u) => [S * Math.sin(u * TAU), (S / 1.4) * Math.sin(2 * u * TAU), altura]);
        add(mix([0, 0, altura], [S * 0.6, 0, altura]));
        add((u) => [S * 0.6 * Math.cos(2 * u * TAU), S * 0.6 * Math.sin(2 * u * TAU), altura + 4 * u]);
        // ley de minimo jerk: la misma que usa el guion de mision
        const long = legs.map((l) => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1], p[2] - l[i][2]), 0));
        const time = long.map((d) => Math.max((1.875 * d) / v_max, Math.sqrt((5.77 * d) / 1.5)));
        const total = time.reduce((a, b) => a + b, 0);
        clock = e.still ? total * 0.7 : (clock + dt * 6) % total;
        // lo mas grande que quepa la mision entera, sea cual sea la escala
        const tall = 0.6 * S + 0.62 * (altura + 4) - 2.2;
        const k = Math.min(e.w / 17, e.h / 12, (e.h * 0.62 - 84) / tall, (e.w * 0.34) / (1.45 * S));
        const at = iso(e, 0.7, k, e.w > 620 ? e.w * 0.14 : 0, k * 2.2, 0.62);
        for (let g = -7; g <= 7; g++) {
          line(e, [at(g, -7, 0), at(g, 7, 0)], "#181818", 1);
          line(e, [at(-7, g, 0), at(7, g, 0)], "#181818", 1);
        }
        let rest = clock;
        let now: number[] = at(0, 0, altura);
        let foot: number[] = now;
        for (let i = 0; i < legs.length; i++) {
          const pts = legs[i].map((p) => at(...p));
          const u = clamp(rest / time[i], 0, 1);
          const s = 10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5;
          const m = Math.round(s * N);
          line(e, pts, "#333", 1.5);
          if (u > 0) {
            line(e, pts.slice(0, m + 1), INK, 2);
            now = pts[m];
            const p = legs[i][m];
            foot = at(p[0], p[1], 0);
          }
          rest -= time[i];
          if (rest < 0) break;
        }
        for (const l of legs) line(e, l.map((p) => at(...p)), "rgba(255,255,255,.2)", 1.5);
        line(e, [now, foot], DIM, 1, [3, 4]);
        ring(e, now[0], now[1], 6, INK, 0, INK);
        e.code(`plan = construir_plan(\n  altura=${altura.toFixed(1)},\n  v_max=${v_max.toFixed(1)},\n  escala=${escala.toFixed(2)})`);
        e.say(e.t("Square, orbit, eight and helix in {0} s of flight. Simplified plan.", Math.round(total)));
      },
    };
  },
};

const cpp: Scene = {
  controls: [{ id: "a", label: "Trust in the gyro", min: 0.5, max: 0.995, step: 0.005, value: 0.96 }],
  start: (e) => {
    let [real, goal, est, acc] = [0, 0.5, 0, 0];
    let seed = 7;
    const noise = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed / 2147483647 - 0.5) * 2;
    };
    const H = 240;
    const top = () => (e.w > 620 ? 70 : 140); // en movil el codigo va encima
    const [R, S, F]: number[][] = [[], [], []];
    let held = 0;
    return {
      move(_, y) {
        goal = clamp(1 - (y - top()) / (e.h - top() - 40), 0, 1) * 2 - 1;
        held = 2;
      },
      frame(dt, t) {
        acc += dt;
        held -= dt;
        if (held < 0 && !e.still) goal = Math.sin(t * 0.9) * 0.65;
        while (acc > 1 / 60) {
          acc -= 1 / 60;
          const before = real;
          real += (goal - real) * 0.09;
          const accel = real + noise() * 0.36;
          const gyro = (real - before) * 60 + 0.06 + noise() * 0.1;
          est = e.v.a * (est + gyro / 60) + (1 - e.v.a) * accel;
          R.push(real);
          S.push(accel);
          F.push(est);
          for (const q of [R, S, F]) if (q.length > H) q.shift();
        }
        const Y = (q: number) => top() + ((1 - q) / 2) * (e.h - top() - 40);
        const X = (i: number) => 20 + ((e.w - 40) * i) / H;
        line(e, [[20, Y(0)], [e.w - 20, Y(0)]], "#1f1f1f", 1);
        S.forEach((q, i) => ring(e, X(i), Y(clamp(q, -1.1, 1.1)), 1.4, DIM, 0, "#5a5a5a"));
        line(e, R.map((q, i) => [X(i), Y(q)]), MID, 1.5, [4, 5]);
        line(e, F.map((q, i) => [X(i), Y(q)]), INK, 2.5);
        if (F.length) ring(e, X(F.length - 1), Y(F.at(-1)!), 5, INK, 0, INK);
        const err = Math.sqrt(F.reduce((s, q, i) => s + (q - R[i]) ** 2, 0) / (F.length || 1));
        e.code(`angle = ${e.v.a.toFixed(3)}f * (angle + gyro * dt)\n      + ${(1 - e.v.a).toFixed(3)}f * accel;`);
        e.say(e.t("Dots: raw sensor. Line: estimate, {0}° off.", (err * 45).toFixed(1)));
      },
    };
  },
};

const arduino: Scene = {
  controls: [{ id: "angle", label: "Angle", min: 0, max: 180, step: 1, value: 60, unit: "°" }],
  start: (e) => {
    let a = 60;
    return {
      frame(dt, t) {
        a += clamp(e.v.angle - a, -dt * 420, dt * 420);
        const wide = e.w > 620;
        const [cx, cy] = [wide ? e.w * 0.3 : e.w * 0.5, wide ? e.h * 0.62 : e.h * 0.58];
        const s = Math.min(e.w * 0.2, e.h * 0.22);
        const { c } = e;
        for (let g = 0; g <= 180; g += 15) {
          const r = Math.PI + (g * Math.PI) / 180;
          line(e, [[cx + Math.cos(r) * s * 1.72, cy + Math.sin(r) * s * 1.72], [cx + Math.cos(r) * s * (g % 45 ? 1.8 : 1.88), cy + Math.sin(r) * s * (g % 45 ? 1.8 : 1.88)]], g % 45 ? DIM : MID, 2);
        }
        c.beginPath();
        c.roundRect(cx - s * 0.62, cy - s * 0.4, s * 1.24, s * 1.5, 8);
        c.fillStyle = "#1a1a1a";
        c.fill();
        c.strokeStyle = DIM;
        c.lineWidth = 1.5;
        c.stroke();
        for (const d of [-1, 1]) line(e, [[cx + d * s * 0.62, cy + s * 0.05], [cx + d * s * 0.95, cy + s * 0.05]], DIM, 10);
        c.save();
        c.translate(cx, cy);
        c.rotate(Math.PI + (a * Math.PI) / 180);
        c.beginPath();
        c.roundRect(-s * 0.22, -s * 0.15, s * 1.72, s * 0.3, s * 0.15);
        c.fillStyle = INK;
        c.fill();
        for (const q of [0.7, 1, 1.3]) ring(e, s * q, 0, s * 0.045, "#101010", 0, "#101010");
        c.restore();
        ring(e, cx, cy, s * 0.1, "#101010", 0, "#101010");
        // senal de mando: un pulso cada 20 ms
        const us = Math.round(1000 + (a / 180) * 1000);
        const [l, r, yb] = [wide ? e.w * 0.56 : 24, e.w - 24, wide ? e.h * 0.66 : e.h * 0.95];
        const up = wide ? 70 : 38;
        const shift = e.still ? 0 : (t * 40) % ((r - l) / 3);
        const pulse = ((r - l) / 3) * (us / 5200);
        c.save();
        c.beginPath();
        c.rect(l, 0, r - l, e.h);
        c.clip();
        const pts: number[][] = [[l - 200, yb]];
        for (let i = -1; i < 4; i++) {
          const x = l + (i * (r - l)) / 3 + shift;
          pts.push([x, yb], [x, yb - up], [x + pulse, yb - up], [x + pulse, yb]);
        }
        pts.push([r + 200, yb]);
        line(e, pts, INK, 2.5);
        c.restore();
        if (wide) word(e, e.t("{0} µs pulse", us), l, yb - up - 22, MID, "left", 14);
        e.code(`servo.write(${Math.round(e.v.angle)});`);
        e.say(e.t("Pulse {0} µs.", us));
      },
    };
  },
};

const robotstudio: Scene = {
  start: (e) => {
    let [tx, ty, x, y] = [e.w * 0.66, e.h * 0.4, e.w * 0.6, e.h * 0.5];
    const ink: number[][] = [];
    let held = 0;
    return {
      move(px, py) {
        [tx, ty] = [px, py];
        held = 3;
      },
      frame(dt, t) {
        held -= dt;
        if (held < 0 && !e.still) [tx, ty] = [e.w * (0.64 + 0.13 * Math.cos(t * 0.9)), e.h * (0.5 + 0.17 * Math.sin(t * 1.8))];
        x += (tx - x) * Math.min(1, dt * 7);
        y += (ty - y) * Math.min(1, dt * 7);
        const [bx, by] = [e.w * 0.3, e.h - 44];
        const L = Math.min(e.w * 0.3, e.h * 0.44);
        const [L1, L2] = [L, L * 0.92];
        const [sx, sy] = [bx, by - 46];
        let [dx, dy] = [x - sx, y - sy];
        const reach = Math.hypot(dx, dy);
        const far = clamp(reach, L1 - L2 + 24, L1 + L2 - 4);
        [dx, dy] = [(dx / reach) * far, (dy / reach) * far];
        const elbow = Math.acos(clamp((far * far - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1));
        const base = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(elbow), L1 + L2 * Math.cos(elbow));
        const [ex, ey] = [sx + Math.cos(base) * L1, sy + Math.sin(base) * L1];
        const [wx, wy] = [sx + dx, sy + dy];
        ink.push([wx, wy + 34]);
        if (ink.length > 220) ink.shift();
        line(e, [[24, by], [e.w - 24, by]], DIM, 2);
        line(e, ink, MID, 1.5);
        e.c.lineCap = "round";
        e.c.fillStyle = "#1d1d1d";
        e.c.beginPath();
        e.c.roundRect(bx - 38, by - 40, 76, 40, 6);
        e.c.fill();
        line(e, [[sx, sy], [ex, ey]], "#d8d8d8", 24);
        line(e, [[ex, ey], [wx, wy]], INK, 17);
        line(e, [[wx, wy], [wx, wy + 18]], "#d8d8d8", 9);
        line(e, [[wx - 9, wy + 34], [wx - 9, wy + 20], [wx + 9, wy + 20], [wx + 9, wy + 34]], INK, 3);
        e.c.lineCap = "butt";
        for (const [jx, jy, r] of [[sx, sy, 17], [ex, ey, 13], [wx, wy, 8]]) ring(e, jx, jy, r, "#101010", 3, INK);
        const deg = (a: number) => Math.round((a * 180) / Math.PI);
        e.say(reach > L1 + L2 ? e.t("Out of reach.") : e.t("Joint 1 {0}°, joint 2 {1}°.", -deg(base), deg(elbow)));
      },
    };
  },
};

const xilinx: Scene = {
  buttons: ["A", "B", "Carry in"],
  start: (e) => {
    const s = [true, false, true];
    const rows = () => [0.3, 0.52, 0.76].map((k) => e.h * k);
    const flip = (i: number) => (s[i] = !s[i]);
    return {
      press: (id) => flip(["A", "B", "Carry in"].indexOf(id)),
      tap(x, y) {
        const d = rows().map((r) => Math.abs(r - y));
        if (x < e.w * 0.3) flip(d.indexOf(Math.min(...d)));
      },
      frame() {
        const [a, b, ci] = s;
        const [ya, yb, yc] = rows();
        const W = e.w;
        const h = Math.min(30, e.h * 0.075, W * 0.058);
        const wire = (on: boolean, pts: number[][]) => line(e, pts, on ? INK : DIM, on ? 2.5 : 1.5);
        const gate = (kind: string, x: number, y: number, on: boolean) => {
          e.c.beginPath();
          e.c.roundRect(x - h * 1.25, y - h, h * 2.5, h * 2, 6);
          e.c.fillStyle = on ? INK : "#101010";
          e.c.fill();
          e.c.strokeStyle = on ? INK : MID;
          e.c.lineWidth = 1.5;
          e.c.stroke();
          word(e, kind, x, y + 1, on ? "#0a0a0a" : MID, "center", W > 620 ? 13 : 11);
        };
        const x1 = a !== b;
        const n1 = a && b;
        const sum = x1 !== ci;
        const n2 = x1 && ci;
        const out = n1 || n2;
        const [g1, g2, g3, end] = [W * 0.36, W * 0.58, W * 0.76, W * 0.9];
        const [y1, y2, y3] = [(ya + yb) / 2, yc - h, e.h * 0.88 - h * 0.4];
        const top = Math.min(ya, y1) - h * 0.2;
        wire(a, [[W * 0.12, ya], [W * 0.25, ya], [W * 0.25, y1 - 8], [g1, y1 - 8]]);
        wire(b, [[W * 0.12, yb], [W * 0.22, yb], [W * 0.22, y1 + 8], [g1, y1 + 8]]);
        wire(a, [[W * 0.25, y1 - 8], [W * 0.25, y3 - 8], [g1, y3 - 8]]);
        wire(b, [[W * 0.22, yb], [W * 0.22, y3 + 8], [g1, y3 + 8]]);
        wire(x1, [[g1, y1], [W * 0.47, y1], [W * 0.47, top + 8], [g2, top + 8]]);
        wire(x1, [[W * 0.47, y1], [W * 0.47, y2 - 8], [g2, y2 - 8]]);
        wire(ci, [[W * 0.12, yc], [W * 0.5, yc], [W * 0.5, y2 + 8], [g2, y2 + 8]]);
        wire(ci, [[W * 0.5, y2 + 8], [W * 0.5, top + 22], [g2, top + 22]]);
        wire(sum, [[g2, top + 15], [end, top + 15]]);
        wire(n2, [[g2, y2], [W * 0.67, y2], [W * 0.67, y3 - 14], [g3, y3 - 14]]);
        wire(n1, [[g1, y3], [g3, y3]]);
        wire(out, [[g3, y3 - 7], [end, y3 - 7]]);
        gate("XOR", g1, y1, x1);
        gate("AND", g1, y3, n1);
        gate("XOR", g2, top + 15, sum);
        gate("AND", g2, y2, n2);
        gate("OR", g3, y3 - 7, out);
        ([["A", ya, a], ["B", yb, b], ["C", yc, ci]] as const).forEach(([n, y, on]) => {
          ring(e, W * 0.1, y, 20, on ? INK : MID, 1.5, on ? INK : "#101010");
          word(e, n, W * 0.1, y + 1, on ? "#0a0a0a" : INK, "center", 15);
        });
        for (const [y, on] of [[top + 15, sum], [y3 - 7, out]] as const) ring(e, end, y, 11, on ? INK : MID, 1.5, on ? INK : "#101010");
        const total = Number(a) + Number(b) + Number(ci);
        e.say(e.t("{0} = {1}, in binary {2}.", `${Number(a)} + ${Number(b)} + ${Number(ci)}`, total, `${out ? 1 : 0}${sum ? 1 : 0}`));
      },
    };
  },
};

export const SCENES: Record<string, Scene> = {
  autocad, matlab, px4, ardupilot, mavlink, gazebo, ros2, python, cpp, arduino, robotstudio, xilinx,
};
