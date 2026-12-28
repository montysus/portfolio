import { BufferAttribute, BufferGeometry, DoubleSide, Group, LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial, Plane, PlaneGeometry, ShadowMaterial, Vector3 } from "three";

import { build, type Geos, load } from "./drone";
import { ease, lerp, orbit, Stage } from "./stage";

/** Orden de montaje. Pesos del modelo de masas del proyecto (simulation/tools/mass_model.py); suman 970 g. */
export const PIECES = [
  { ids: ["frame"], grams: 229, name: "Carbon frame", from: [0, 0, 0] },
  { ids: ["fc"], grams: 135.3, name: "Flight controller, power and wiring", from: [0, 0, 0.075] },
  { ids: ["cage"], grams: 50, name: "Printed cage", from: [0, 0, 0.15] },
  { ids: ["pi"], grams: 50, name: "Onboard computer", from: [0, 0, 0.215] },
  { ids: ["gps", "radio"], grams: 57, name: "GPS and radio link", from: [0, 0, 0.285] },
  { ids: ["rotors"], grams: 132, name: "Four motors and propellers", from: [0, 0, 0.12] },
  { ids: ["gear"], grams: 116.7, name: "Landing gear", from: [0, 0, -0.1] },
  { ids: ["battery"], grams: 200, name: "Battery", from: [0, 0, -0.21] },
] as const;
const START = 0.9;
const EACH = 0.82;
export const DOCK = (i: number) => (i ? START + i * EACH : 0);
export const SWEEP = START + PIECES.length * EACH + 0.6; // empieza el paso a gemelo
export const LENGTH = SWEEP + 5.4;

export type Weight = { t: number; playing: boolean; ended: boolean; grams: number; step: number };

export async function assembly(host: HTMLElement, tell: (r: Weight) => void) {
  const geos: Geos = await load();
  let t = 0;
  let playing = false;
  let az = -0.72;
  let el = 0.3;

  const stage = new Stage(host, (dt) => {
    if (playing) {
      t = Math.min(LENGTH, t + dt);
      if (t >= LENGTH) playing = false;
    }
    pose();
    return playing;
  });
  const { scene, camera, sun, renderer } = stage;
  renderer.localClippingEnabled = true;

  const cutA = new Plane(new Vector3(-1, 0, 0), 9); // queda el dron real en x < c
  const cutB = new Plane(new Vector3(1, 0, 0), -9); // aparece el gemelo en x > c
  const real = build(geos, new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.12, envMapIntensity: 1.15, clippingPlanes: [cutA], side: DoubleSide, clipShadows: true }));
  const both = new Group();
  both.add(real.all);

  // el gemelo: la misma malla que usa el simulador, en blanco y con sus aristas
  const twin = build(geos, new MeshStandardMaterial({ color: "#f7f8f9", roughness: 0.9, metalness: 0, clippingPlanes: [cutB], side: DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 }));
  const wire = new LineBasicMaterial({ color: "#15171a", transparent: true, opacity: 0.42, clippingPlanes: [cutB] });
  const edges: Record<string, BufferGeometry> = {};
  for (const [name, g] of Object.entries(geos)) {
    const idx = g.index!.array;
    const p = g.attributes.position;
    const seen = new Set<string>();
    const out: number[] = [];
    const key = (i: number) => `${p.getX(i).toFixed(5)},${p.getY(i).toFixed(5)},${p.getZ(i).toFixed(5)}`;
    const keys = Array.from({ length: p.count }, (_, i) => key(i));
    for (let i = 0; i < idx.length; i += 3)
      for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
        const [u, v] = [idx[i + a], idx[i + b]];
        const k = keys[u] < keys[v] ? `${keys[u]}|${keys[v]}` : `${keys[v]}|${keys[u]}`;
        if (seen.has(k)) continue;
        seen.add(k);
        out.push(p.getX(u), p.getY(u), p.getZ(u), p.getX(v), p.getY(v), p.getZ(v));
      }
    edges[name] = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(out), 3));
  }
  twin.all.traverse((o) => {
    const m = o as Mesh;
    const name = Object.keys(geos).find((k) => geos[k] === m.geometry);
    if (name) m.add(new LineSegments(edges[name], wire));
  });
  both.add(twin.all);
  scene.add(both);
  twin.rotors.forEach((r) => (r.disc.visible = false));

  const floorInk = new ShadowMaterial({ opacity: 0 });
  const floor = new Mesh(new PlaneGeometry(6, 6), floorInk);
  floor.receiveShadow = true;
  floor.position.z = -0.168;
  scene.add(floor);
  sun.position.set(-0.12, -0.18, 2);
  sun.target.position.set(0, 0, 0);
  const c = sun.shadow.camera;
  c.left = c.bottom = -0.45;
  c.right = c.top = 0.45;
  c.near = 0.4;
  c.far = 4;
  c.updateProjectionMatrix();

  const pose = () => {
    const arrive = PIECES.map((_, i) => (i ? ease(t, DOCK(i) - EACH * 0.94, DOCK(i)) : 1));
    const place = (name: string, i: number) => {
      const left = 1 - arrive[i];
      const [x, y, z] = PIECES[i].from.map((v) => v * left);
      if (name === "rotors") real.rotors.forEach((r) => r.g.position.set(Math.sign(r.g.position.x) * 0.1228, Math.sign(r.g.position.y) * 0.1228, z));
      else if (name === "radio") real.parts[name].position.set(x, y + 0.07 * left, z * 0.35);
      else real.parts[name].position.set(x, y, z);
    };
    PIECES.forEach((p, i) => p.ids.forEach((id) => place(id, i)));
    const grams = PIECES.reduce((s, p, i) => s + p.grams * (i ? ease(t, DOCK(i) - 0.22, DOCK(i) + 0.05) : 1), 0);
    const go = ease(t, SWEEP, SWEEP + 2.2);
    const x = lerp(0.24, -0.24, go);
    cutA.constant = x;
    cutB.constant = -x;
    real.all.visible = go < 1;
    twin.all.visible = go > 0;
    real.rotors.forEach((r) => (r.disc.visible = false));
    // el gemelo despega: ya se puede volar
    const fly = ease(t, SWEEP + 2.5, LENGTH);
    twin.all.position.z = 0.06 * fly;
    const turns = Math.max(0, t - SWEEP - 2.3);
    twin.rotors.forEach((r) => (r.spin.rotation.z = r.dir * (turns < 1 ? 7 * turns * turns : 7 + 14 * (turns - 1))));
    const joined = ease(t, 0.4, SWEEP - 0.6);
    floorInk.opacity = 0.2 * ease(t, SWEEP - 1.4, SWEEP - 0.5);
    const fov = (camera.fov * Math.PI) / 360;
    const wide = 0.185 / Math.tan(Math.atan(Math.tan(fov) * camera.aspect)); // que quepan los brazos
    const tall = lerp(0.345, 0.15, joined) / Math.tan(fov);
    const R = Math.max(wide, tall) + 0.15;
    const a = az + 0.5 * ease(t, 0, SWEEP) + 0.25 * ease(t, SWEEP, LENGTH);
    const mid = lerp(0.03, -0.03, joined);
    camera.position.set(Math.cos(a) * Math.cos(el) * R, Math.sin(a) * Math.cos(el) * R, mid + Math.sin(el) * R);
    camera.lookAt(0, 0, mid);
    let step = 0;
    PIECES.forEach((_, i) => i && t >= DOCK(i) - EACH * 0.8 && (step = i));
    if (t >= SWEEP) step = PIECES.length;
    if (t >= SWEEP + 2.4) step = PIECES.length + 1;
    tell({ t, playing, ended: t >= LENGTH, grams, step });
  };

  const off = orbit(host, (dx, dy) => {
    az -= dx * 0.007;
    el = Math.min(1.2, Math.max(-0.25, el + dy * 0.005));
    stage.wake();
  });
  return {
    play() {
      if (t >= LENGTH) t = 0;
      playing = true;
      stage.wake();
    },
    pause() {
      playing = false;
      stage.wake();
    },
    seek(v: number) {
      playing = false;
      t = Math.min(LENGTH, Math.max(0, v));
      stage.wake();
    },
    stop() {
      off();
      stage.stop();
    },
  };
}