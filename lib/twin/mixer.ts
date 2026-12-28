/**
 * Mezcla de motores del dron, con los datos de su modelo de simulación (mi_drone/model.sdf).
 * Ejes del cuerpo: x adelante, y izquierda, z arriba. Empuje en newtons, pares en newton·metro.
 * Orden de PX4: 1 delante derecha, 2 detrás izquierda, 3 delante izquierda, 4 detrás derecha.
 */
export const MASS = 0.97;
export const INERTIA = [0.0056, 0.0052, 0.0075] as const;
export const ARM = 0.1228;
export const TORQUE = 0.014;
export const MAX = 9.32;
export const G = 9.81;
export const HOVER = (MASS * G) / 4;

/** spin: +1 gira a izquierdas visto desde arriba. */
export const MOTORS = [
  { name: "front right", x: ARM, y: -ARM, spin: 1 },
  { name: "rear left", x: -ARM, y: ARM, spin: 1 },
  { name: "front left", x: ARM, y: ARM, spin: -1 },
  { name: "rear right", x: -ARM, y: -ARM, spin: -1 },
] as const;

/** De empuje total y pares (alabeo, cabeceo, guiñada) al empuje de cada motor. */
export function mix(force: number, [tx, ty, tz]: readonly number[]) {
  return MOTORS.map((m) => {
    const f = force / 4 + (tx * Math.sign(m.y)) / (4 * ARM) - (ty * Math.sign(m.x)) / (4 * ARM) - (tz * m.spin) / (4 * TORQUE);
    return Math.min(MAX, Math.max(0, f));
  });
}

/** Lo contrario: lo que hacen al dron cuatro empujes. Una hélice a izquierdas empuja el cuerpo a derechas. */
export function unmix(f: readonly number[]) {
  let [force, tx, ty, tz] = [0, 0, 0, 0];
  MOTORS.forEach((m, i) => {
    force += f[i];
    tx += m.y * f[i];
    ty -= m.x * f[i];
    tz -= m.spin * TORQUE * f[i];
  });
  return { force, torque: [tx, ty, tz] };
}

/** Mandos de -1 a 1. pitch > 0 adelante, roll > 0 derecha, yaw > 0 gira a la derecha, climb > 0 sube. */
export type Sticks = { pitch: number; roll: number; yaw: number; climb: number };

export const LEAN = (25 * Math.PI) / 180;

/** Vuelo con mandos: inclina, reparte entre motores y mueve. Mismo reparto que en vuelo, con respuesta algo más lenta para que se vea. */
export class Flight {
  roll = 0;
  pitch = 0; // > 0 morro abajo (giro +y)
  yaw = 0; // > 0 a la izquierda (giro +z)
  rate = [0, 0, 0];
  vel = [0, 0, 0];
  pos = [0, 0, 0];
  thrust = MOTORS.map(() => HOVER);

  step(dt: number, s: Sticks) {
    const want = [clamp((s.roll * LEAN - this.roll) * 4.2, 2.4), clamp((s.pitch * LEAN - this.pitch) * 4.2, 2.4), -s.yaw * 1.7];
    const torque = want.map((w, i) => INERTIA[i] * clamp((w - this.rate[i]) * (i === 2 ? 5 : 9), i === 2 ? 7 : 30));
    const lift = Math.cos(this.roll) * Math.cos(this.pitch);
    const up = clamp((s.climb * 1.4 - this.vel[2]) * 3.2, 5);
    const goal = mix((MASS * (G + up)) / Math.max(0.6, lift), torque);
    this.thrust = this.thrust.map((f, i) => f + (goal[i] - f) * Math.min(1, dt / 0.04));
    const real = unmix(this.thrust);
    this.rate = this.rate.map((w, i) => w + (real.torque[i] / INERTIA[i]) * dt);
    this.roll += this.rate[0] * dt;
    this.pitch += this.rate[1] * dt;
    this.yaw += this.rate[2] * dt;
    const a = real.force / MASS;
    const ahead = Math.sin(this.pitch) * Math.cos(this.roll) * a;
    const left = -Math.sin(this.roll) * a;
    const [c, n] = [Math.cos(this.yaw), Math.sin(this.yaw)];
    const acc = [ahead * c - left * n, ahead * n + left * c, lift * a - G];
    for (let i = 0; i < 3; i++) {
      this.vel[i] += (acc[i] - this.vel[i] * (i < 2 ? 1.1 : 0)) * dt;
      this.pos[i] += this.vel[i] * dt;
    }
  }
}

export const clamp = (x: number, a: number) => Math.min(a, Math.max(-a, x));

const both = (a: string, b: string) => (a && b ? `${a} and ${b}` : a || b);

/** La frase que explica lo que está pasando. */
export function explain(s: Sticks, f: Flight) {
  const lean = both(s.pitch > 0.12 ? "forward" : s.pitch < -0.12 ? "back" : "", s.roll > 0.12 ? "right" : s.roll < -0.12 ? "left" : "");
  if (lean) {
    const d = mix(4 * HOVER, [s.roll, s.pitch, 0].map((v) => v * 0.4)).map((x) => x - HOVER);
    const top = Math.max(...d);
    const hard = MOTORS.filter((_, i) => d[i] > top * 0.55).map((m) => m.name);
    const off = Math.hypot(s.roll * LEAN - f.roll, s.pitch * LEAN - f.pitch);
    if (off < 0.07) return `The four level out to hold the lean, and it flies ${lean}.`;
    const who = hard.length === 1 ? `${hard[0]} pushes` : `the two ${pair(hard)} motors push`;
    return `${who[0].toUpperCase()}${who.slice(1)} harder, so the drone leans ${lean}.`;
  }
  if (Math.abs(s.yaw) > 0.12) return s.yaw > 0 ? "The two motors that spin left speed up, so the body turns right." : "The two motors that spin right speed up, so the body turns left.";
  if (Math.abs(s.climb) > 0.12) return s.climb > 0 ? "All four push harder, so it climbs." : "All four ease off, so it comes down.";
  if (Math.hypot(f.roll, f.pitch) > 0.07) return "Sticks centred: the motors bring it back level.";
  return "All four push the same, so it hovers.";
}

const pair = (n: string[]) => ["front", "rear", "left", "right"].find((w) => n.every((x) => x.includes(w))) ?? n.join(" and ");