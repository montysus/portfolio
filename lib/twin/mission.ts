import type { T } from "../idioma";
import {
  BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShadowMaterial, SphereGeometry, Vector3,
} from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

import { build, load, unzip } from "./drone";
import { ease, floorGrid, lerp, orbit, Stage } from "./stage";

export const SHAPES = [
  { id: "square", name: "Square", from: 0, to: 50.2 },
  { id: "orbit", name: "Orbit", from: 50.3, to: 93.1 },
  { id: "eight", name: "Figure eight", from: 93.2, to: 157 },
  { id: "helix", name: "Helix", from: 157.1, to: 208.2 },
] as const;
export type View = "free" | "chase" | "top";
export type Reading = { shape: string; t: number; span: number; playing: boolean; ended: boolean; error: number; height: number; speed: number; tilt: number; thrust: number[] };

const COLS = 17;
const HZ = 10;

/** El registro de la misión en el gemelo: 10 filas por segundo, en enteros y por diferencias. */
async function log() {
  const buf = await unzip("/p/autonomous-uav/mission.bin");
  const raw = new Int16Array(buf);
  const n = raw.length / COLS;
  const cols = Array.from({ length: COLS }, (_, c) => {
    const out = new Float32Array(n);
    let v = 0;
    const k = c === 0 ? 0.01 : c > 9 && c < 13 ? Math.PI / 180 / 50 : 0.001;
    for (let i = 0; i < n; i++) out[i] = (v += raw[c * n + i]) * k;
    return out;
  });
  return { n, cols };
}

/** Con `auto` va sola: al acabar una figura empieza la siguiente. */
export async function mission(host: HTMLElement, tell: (r: Reading) => void, t_: T, auto = false) {
  const [geos, { n, cols }] = await Promise.all([load(), log()]);
  // el registro va en norte, este, arriba; la escena, en este, norte, arriba
  const at = (c: number, i: number) => new Vector3(cols[c + 1][i], cols[c][i], cols[c + 2][i]);
  const mixAt = (c: number, f: number) => {
    const i = Math.min(n - 2, Math.max(0, Math.floor(f)));
    return lerp(cols[c][i], cols[c][i + 1], Math.min(1, f - i));
  };

  let shape: (typeof SHAPES)[number] = SHAPES[0];
  let view: View = "free";
  let t = 0;
  let speed = 4;
  let playing = false;
  let rest = 0; // pausa entre figuras, cuando va sola
  let cut = 1; // paso suave entre camaras
  const seat = { pos: new Vector3(), look: new Vector3() };
  const from = { pos: new Vector3(), look: new Vector3() };
  let az = -0.9;
  let el = 0.5;
  let heading = 0;
  let size = 3.8; // de lejos, el dron se dibuja mayor para que se vea
  let sizeFrom = 3.8;

  const stage = new Stage(host, (dt) => {
    if (playing) {
      t = Math.min(shape.to - shape.from, t + dt * speed);
      if (t >= shape.to - shape.from) {
        playing = false;
        rest = auto ? 1.6 : 0;
      }
    } else if (rest > 0) {
      rest -= dt;
      if (rest <= 0) {
        shape = SHAPES[(SHAPES.indexOf(shape) + 1) % SHAPES.length];
        t = 0;
        draw();
        change();
        playing = true;
      }
    }
    if (cut < 1) cut = Math.min(1, cut + dt / 0.9);
    pose(dt);
    return playing || cut < 1 || rest > 0;
  });
  const { scene, camera, sun } = stage;

  const drone = build(geos);
  scene.add(drone.all);
  const ground = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ opacity: 0.2 }));
  ground.receiveShadow = true;
  scene.add(ground);
  const mat = floorGrid(1, 14, host);
  scene.add(mat);

  const plan = new LineMaterial({ color: 0x7b7f86, linewidth: 2, dashed: true, dashSize: 0.14, gapSize: 0.1 });
  const ghost = new LineMaterial({ color: 0xa9adb3, linewidth: 1.5 });
  const trail = new LineMaterial({ color: 0x0a0a0a, linewidth: 3.5 });
  const bar = new LineMaterial({ color: 0x0a0a0a, linewidth: 2 });
  const lines = new Group();
  scene.add(lines);
  const ribbon = new MeshBasicMaterial({ color: "#0a0a0a", transparent: true, opacity: 0.2, side: 2, depthWrite: false });
  let done: Line2;
  let box = { mid: new Vector3(), pts: [] as Vector3[] };
  let first = 0;
  let count = 0;

  /* Ejes en metros desde el punto de despegue: tres reglas finas y sus numeros, que siguen a la camara. */
  const rule = new LineMaterial({ color: 0x5d6067, linewidth: 1.25 });
  const axes = new Group();
  scene.add(axes);
  const sheet = document.createElement("div");
  sheet.className = "ejes";
  sheet.setAttribute("aria-hidden", "true");
  host.append(sheet);
  let marks: { el: HTMLElement; at: Vector3; up: boolean }[] = [];
  const measure = (lo: Vector3, hi: Vector3) => {
    for (const c of [...axes.children]) {
      axes.remove(c);
      (c as Mesh).geometry.dispose();
    }
    sheet.replaceChildren();
    marks = [];
    const even = (v: number) => Math.round(v / 2) * 2;
    const [x0, x1, y0, y1, z1] = [even(lo.x - 0.4), even(hi.x + 0.4), even(lo.y - 0.4), even(hi.y + 0.4), even(hi.z + 0.6)];
    const line = (a: Vector3, b: Vector3, up = false) => {
      const l = new Line2(new LineGeometry(), rule);
      l.geometry.setPositions([a.x, a.y, a.z, b.x, b.y, b.z]);
      l.frustumCulled = false;
      l.userData.up = up;
      axes.add(l);
    };
    const write = (text: string, at: Vector3, name = false, up = false) => {
      const el = document.createElement("span");
      el.textContent = text;
      if (name) el.className = "nombre-eje";
      sheet.append(el);
      marks.push({ el, at, up });
    };
    line(new Vector3(x0, y0, 0), new Vector3(x1, y0, 0));
    line(new Vector3(x0, y0, 0), new Vector3(x0, y1, 0));
    line(new Vector3(x0, y1, 0), new Vector3(x0, y1, z1), true);
    for (let x = x0; x <= x1; x += 2) {
      line(new Vector3(x, y0, 0), new Vector3(x, y0 - 0.18, 0));
      if (x > x0) write(String(x), new Vector3(x, y0 - 0.5, 0));
    }
    for (let y = y0; y <= y1; y += 2) {
      line(new Vector3(x0, y, 0), new Vector3(x0 - 0.18, y, 0));
      if (y > y0) write(String(y), new Vector3(x0 - 0.5, y, 0));
    }
    for (let z = 2; z <= z1; z += 2) {
      line(new Vector3(x0, y1, z), new Vector3(x0 - 0.13, y1 + 0.13, z), true);
      write(String(z), new Vector3(x0 - 0.36, y1 + 0.36, z), false, true);
    }
    write(t_("East, m"), new Vector3((x0 + x1) / 2, y0 - 1.4, 0), true);
    write(t_("North, m"), new Vector3(x0 - 1.7, (y0 + y1) / 2, 0), true);
    write(t_("Height, m"), new Vector3(x0, y1, z1 + 0.6), true, true);
    return [new Vector3(x0, y0, 0), new Vector3(x1, y0, 0), new Vector3(x0, y1, 0), new Vector3(x0, y1, z1)];
  };
  const seen = new Vector3();
  const follow = () => {
    sheet.hidden = view === "chase";
    axes.visible = !sheet.hidden;
    if (sheet.hidden) return;
    for (const c of axes.children) c.visible = !(c.userData.up && view === "top");
    for (const m of marks) {
      m.el.hidden = m.up && view === "top"; // desde arriba, la altura es un punto
      seen.copy(m.at).project(camera);
      m.el.style.transform = `translate(${(((seen.x + 1) / 2) * stage.w).toFixed(1)}px, ${(((1 - seen.y) / 2) * stage.h).toFixed(1)}px) translate(-50%, -50%)`;
    }
  };

  const target = new Mesh(new SphereGeometry(0.055, 24, 16), new MeshBasicMaterial({ color: "#7b7f86" }));
  scene.add(target);
  const gap = new Line2(new LineGeometry(), bar);
  gap.geometry.setPositions([0, 0, 0, 0, 0, 1]);
  const fall = new Line2(new LineGeometry(), new LineMaterial({ color: 0xa9adb3, linewidth: 1.25 }));
  fall.geometry.setPositions([0, 0, 0, 0, 0, 1]);
  scene.add(gap, fall);
  const span = (l: Line2, a: Vector3, b: Vector3) => {
    const s = l.geometry.attributes.instanceStart;
    s.setXYZ(0, a.x, a.y, a.z);
    l.geometry.attributes.instanceEnd.setXYZ(0, b.x, b.y, b.z);
    s.needsUpdate = true;
    l.frustumCulled = false;
  };

  const draw = () => {
    for (const c of [...lines.children]) {
      lines.remove(c);
      (c as Mesh).geometry.dispose();
    }
    first = Math.round(shape.from * HZ);
    count = Math.round((shape.to - shape.from) * HZ);
    const [want, flown, strip] = [[] as number[], [] as number[], [] as number[]];
    const [lo, hi] = [new Vector3(99, 99, 99), new Vector3(-99, -99, -99)];
    for (let i = 0; i <= count; i++) {
      const [a, b] = [at(1, first + i), at(4, first + i)];
      want.push(a.x, a.y, a.z);
      flown.push(b.x, b.y, b.z);
      strip.push(a.x, a.y, a.z, b.x, b.y, b.z);
      lo.min(a).min(b);
      hi.max(a).max(b);
    }
    const make = (p: number[], m: LineMaterial) => {
      const l = new Line2(new LineGeometry(), m);
      l.geometry.setPositions(p);
      l.frustumCulled = false;
      if (m === plan) l.computeLineDistances();
      lines.add(l);
      return l;
    };
    make(want, plan);
    make(flown, ghost);
    done = make(flown, trail);
    const idx: number[] = [];
    for (let i = 0; i < count; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const s = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(strip), 3));
    s.setIndex(idx);
    const m = new Mesh(s, ribbon);
    m.frustumCulled = false;
    lines.add(m);
    const mid = lo.clone().add(hi).multiplyScalar(0.5);
    const pts: Vector3[] = [];
    for (let i = 0; i <= count; i += 12) pts.push(at(4, first + i));
    pts.push(...measure(lo, hi)); // los ejes tambien caben en el encuadre
    box = { mid, pts };
  };

  const P = new Vector3();
  const W = new Vector3();
  const pos = new Vector3();
  const look = new Vector3();
  const pose = (dt: number) => {
    const f = (shape.from + t) * HZ;
    P.set(mixAt(5, f), mixAt(4, f), mixAt(6, f));
    W.set(mixAt(2, f), mixAt(1, f), mixAt(3, f));
    const [roll, pitch, yaw] = [mixAt(10, f), mixAt(11, f), mixAt(12, f)];
    drone.all.position.copy(P);
    drone.all.rotation.set(roll, -pitch, Math.PI / 2 - yaw, "ZYX");
    size = lerp(sizeFrom, view === "chase" ? 1 : camera.aspect < 1.2 ? 4 : 3.8, ease(cut, 0, 1));
    drone.all.scale.setScalar(size);
    const thrust = [13, 14, 15, 16].map((c) => mixAt(c, f));
    if (playing) drone.rotors.forEach((r) => (r.spin.rotation.z += r.dir * dt * 16));
    target.position.copy(W);
    target.scale.setScalar(lerp(0.32, 1, (size - 1) / 1.5));
    span(gap, P, W);
    span(fall, P, new Vector3(P.x, P.y, 0));
    done.geometry.instanceCount = Math.max(1, Math.floor(f - first));

    heading += Math.atan2(Math.sin(yaw - heading), Math.cos(yaw - heading)) * (dt ? Math.min(1, dt * 2.2) : 1);
    if (view === "chase") {
      const [c, s] = [Math.sin(heading), Math.cos(heading)];
      pos.set(P.x - c * 1.05 + s * 0.42, P.y - s * 1.05 - c * 0.42, P.z + 0.5);
      look.set(P.x + c * 0.12, P.y + s * 0.12, P.z - 0.03);
    } else {
      // distancia justa para que quepa todo el recorrido, con aire para el dron
      const v = Math.tan((camera.fov * Math.PI) / 360);
      const [up, turn] = view === "top" ? [1.5705, -Math.PI / 2] : [el, az];
      const back = new Vector3(Math.cos(turn) * Math.cos(up), Math.sin(turn) * Math.cos(up), Math.sin(up));
      const side = new Vector3(-Math.sin(turn), Math.cos(turn), 0);
      const top = back.clone().cross(side);
      let [R, lo, hi] = [0, 9, -9];
      for (const q of box.pts) {
        const d = q.clone().sub(box.mid);
        const y = d.dot(top);
        lo = Math.min(lo, y);
        hi = Math.max(hi, y);
        R = Math.max(R, d.dot(back) + (Math.abs(d.dot(side)) + 0.26 * (camera.aspect < 1.2 ? 4 : 3.8)) / (v * camera.aspect));
      }
      for (const q of box.pts) {
        const d = q.clone().sub(box.mid);
        R = Math.max(R, d.dot(back) + (Math.abs(d.dot(top) - (lo + hi) / 2) + 0.8) / v);
      }
      look.copy(box.mid).addScaledVector(top, (lo + hi) / 2);
      pos.copy(look).addScaledVector(back, R);
    }
    const u = ease(cut, 0, 1);
    seat.pos.lerpVectors(from.pos, pos, u);
    seat.look.lerpVectors(from.look, look, u);
    camera.position.copy(seat.pos);
    camera.lookAt(seat.look);
    camera.updateMatrixWorld();
    follow();
    sun.position.set(P.x - 0.25, P.y - 0.35, P.z + 6);
    sun.target.position.copy(P);
    const c = sun.shadow.camera;
    if (c.right !== 1.2) {
      c.left = c.bottom = -1.2;
      c.right = c.top = 1.2;
      c.near = 1;
      c.far = 20;
      c.updateProjectionMatrix();
    }
    tell({
      shape: shape.id, t, span: shape.to - shape.from, playing, ended: t >= shape.to - shape.from,
      error: P.distanceTo(W), height: P.z, speed: Math.hypot(mixAt(7, f), mixAt(8, f), mixAt(9, f)),
      tilt: Math.acos(Math.cos(roll) * Math.cos(pitch)), thrust,
    });
  };
  const change = () => {
    from.pos.copy(camera.position);
    from.look.copy(seat.look);
    sizeFrom = size;
    cut = 0;
    stage.wake();
  };

  draw();
  const off = orbit(host, (dx, dy) => {
    if (view !== "free") return;
    az -= dx * 0.006;
    el = Math.min(1.35, Math.max(0.12, el + dy * 0.005));
    stage.wake();
  });

  return {
    play() {
      if (t >= shape.to - shape.from) t = 0;
      playing = true;
      stage.wake();
    },
    pause() {
      playing = false;
      rest = 0;
      stage.wake();
    },
    seek(v: number) {
      playing = false;
      t = Math.min(shape.to - shape.from, Math.max(0, v));
      stage.wake();
    },
    shape(id: string) {
      shape = SHAPES.find((s) => s.id === id)!;
      t = 0;
      draw();
      change();
    },
    view(v: View) {
      view = v;
      change();
    },
    speed(v: number) {
      speed = v;
    },
    stop() {
      off();
      sheet.remove();
      stage.stop();
    },
  };
}