// node --test scripts/mixer.test.mjs
// La mezcla de motores de la web frente al modelo del simulador (mi_drone/model.sdf del repositorio del dron).
import assert from "node:assert/strict";
import { test } from "node:test";

import { ARM, explain, Flight, HOVER, MASS, MAX, mix, MOTORS, TORQUE, unmix } from "../lib/twin/mixer.ts";

// posicion (x adelante, y izquierda) y giro de cada rotor, copiados del SDF: rotor_0 a rotor_3
const SDF = [
  { x: 0.1228, y: -0.1228, turn: "ccw" },
  { x: -0.1228, y: 0.1228, turn: "ccw" },
  { x: 0.1228, y: 0.1228, turn: "cw" },
  { x: -0.1228, y: -0.1228, turn: "cw" },
];
const zero = { pitch: 0, roll: 0, yaw: 0, climb: 0 };
const fly = (s, seconds) => {
  const f = new Flight();
  for (let i = 0; i < seconds * 240; i++) f.step(1 / 240, { ...zero, ...s });
  return f;
};
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} no es ${b}`);

test("motores: posicion, giro, empuje y par del SDF", () => {
  MOTORS.forEach((m, i) => {
    near(m.x, SDF[i].x);
    near(m.y, SDF[i].y);
    assert.equal(m.spin === 1 ? "ccw" : "cw", SDF[i].turn);
    assert.equal(m.name, `${SDF[i].x > 0 ? "front" : "rear"} ${SDF[i].y > 0 ? "left" : "right"}`);
  });
  near(MAX, 1.278e-6 * 2700 ** 2, 0.01);
  near(TORQUE, 0.014);
  near(ARM, 0.1228);
  near(HOVER * 4, MASS * 9.81);
});

test("el reparto es el inverso exacto de la fisica", () => {
  const { force, torque } = unmix(mix(9.5, [0.12, -0.09, 0.02]));
  near(force, 9.5);
  [0.12, -0.09, 0.02].forEach((t, i) => near(torque[i], t));
});

test("signos: cada mando mueve el dron hacia donde dice", () => {
  const a = fly({ pitch: 1 }, 1.5);
  assert.ok(a.pitch > 0.3 && a.vel[0] > 1 && Math.abs(a.vel[1]) < 1e-6, "adelante");
  const b = fly({ roll: 1 }, 1.5);
  assert.ok(b.roll > 0.3 && b.vel[1] < -1, "derecha");
  const c = fly({ yaw: 1 }, 1);
  assert.ok(c.yaw < -0.8, "gira a la derecha");
  const d = fly({ climb: 1 }, 2);
  assert.ok(d.pos[2] > 1, "sube");
  const e = fly({ pitch: 0.7, roll: 0.7 }, 1.5);
  assert.ok(Math.abs(e.vel[2]) < 0.15, "mantiene la altura inclinado");
  const f = fly({}, 3);
  assert.ok(Math.hypot(...f.pos) < 1e-6 && f.thrust.every((t) => Math.abs(t - HOVER) < 1e-6), "quieto");
});

test("motores que aprietan", () => {
  const d = (tau) => mix(4 * HOVER, tau).map((f) => Math.sign(Math.round((f - HOVER) * 1e6)));
  assert.deepEqual(d([0, 0.1, 0]), [-1, 1, -1, 1]); // adelante: aprietan los de atras
  assert.deepEqual(d([0.1, 0, 0]), [-1, 1, 1, -1]); // derecha: aprietan los de la izquierda
  assert.deepEqual(d([0, 0, -0.01]), [1, 1, -1, -1]); // giro a derechas: aceleran los que giran a izquierdas
});

test("las frases dicen lo mismo que los motores", () => {
  const say = (s) => explain({ ...zero, ...s }, new Flight());
  assert.equal(say({ pitch: 1, roll: -1 }), "Rear right pushes harder, so the drone leans forward and left.");
  assert.equal(say({ pitch: 1 }), "The two rear motors push harder, so the drone leans forward.");
  assert.equal(say({ roll: 1 }), "The two left motors push harder, so the drone leans right.");
  assert.equal(say({ yaw: 1 }), "The two motors that spin left speed up, so the body turns right.");
  assert.equal(say({}), "All four push the same, so it hovers.");
});