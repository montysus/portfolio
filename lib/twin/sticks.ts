import { ConeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, ShadowMaterial, TorusGeometry } from "three";

import { build, load } from "./drone";
import { explain, Flight, HOVER, MOTORS, type Sticks } from "./mixer";
import { floorGrid, orbit, Stage } from "./stage";

/** Demostración de entrada: una orden cada vez, con descanso en medio. */
const DEMO: [number, Partial<Sticks>][] = [
  [0.9, {}],
  [2.1, { pitch: 0.85 }],
  [1.3, {}],
  [2.1, { pitch: 0.65, roll: -0.65 }],
  [1.3, {}],
  [2.0, { yaw: 0.8 }],
  [1.1, {}],
  [2.1, { pitch: -0.8 }],
  [1.3, {}],
  [1.9, { climb: 0.8 }],
  [1.9, { climb: -0.8 }],
];
const LOOP = DEMO.reduce((s, [d]) => s + d, 0);
const REST: Sticks = { pitch: 0, roll: 0, yaw: 0, climb: 0 };
const IDLE = 7;

export type Hand = { sticks: Sticks; demo: boolean; say: string; thrust: number[] };

export async function sticks(host: HTMLElement, tell: (h: Hand) => void) {
  const geos = await load();
  const f = new Flight();
  let hand: Sticks = { ...REST };
  let now: Sticks = { ...REST };
  let demo = true;
  let clock = 0;
  let quiet = 0;
  let held = false;
  let az = -2.55;
  let el = 0.42;
  let line = "";
  let since = 9;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let still = calm; // sin movimiento: el dron ya inclinado, quieto, hasta que alguien coja un mando

  const stage = new Stage(host, (dt) => {
    if (still) {
      pose(0);
      return false;
    }
    clock += dt;
    if (!demo && !held && !calm) {
      quiet += dt;
      if (quiet > IDLE) {
        demo = true;
        clock = 0;
      }
    }
    let goal = hand;
    if (demo) {
      let u = clock % LOOP;
      goal = { ...REST };
      for (const [d, s] of DEMO) {
        if (u < d) {
          goal = { ...REST, ...s };
          break;
        }
        u -= d;
      }
    }
    const k = Math.min(1, dt * (demo ? 7 : 30));
    now = Object.fromEntries(Object.entries(goal).map(([n, v]) => [n, now[n as keyof Sticks] + (v - now[n as keyof Sticks]) * k])) as Sticks;
    const steps = Math.max(1, Math.round(dt * 240));
    for (let i = 0; i < steps && dt; i++) f.step(dt / steps, now);
    pose(dt);
    return true;
  });
  const { scene, camera, sun } = stage;

  const drone = build(geos);
  const body = new Group();
  body.add(drone.all);
  scene.add(body);

  const ink = new MeshStandardMaterial({ color: "#0b0b0c", roughness: 0.6 });
  const soft = new MeshBasicMaterial({ color: "#6d7177" });
  const arrows = MOTORS.map((m) => {
    const g = new Group();
    const stem = new Mesh(new CylinderGeometry(0.0045, 0.0045, 1, 20).rotateX(Math.PI / 2).translate(0, 0, 0.5), ink);
    const tip = new Mesh(new ConeGeometry(0.0125, 0.026, 28).rotateX(Math.PI / 2).translate(0, 0, 0.013), ink);
    g.add(stem, tip);
    g.position.set(m.x, m.y, 0.036);
    body.add(g);
    // giro de cada hélice, a la vista
    const ring = new Group();
    const arc = new Mesh(new TorusGeometry(0.075, 0.0014, 8, 60, 1.5), soft);
    const head = new Mesh(new ConeGeometry(0.0058, 0.015, 16), soft);
    head.position.set(0.075 * Math.cos(1.5), 0.075 * Math.sin(1.5), 0);
    head.rotation.z = 1.5;
    ring.add(arc, head);
    if (m.spin < 0) ring.scale.y = -1;
    ring.rotation.z = Math.atan2(m.y, m.x) - (m.spin * 1.5) / 2;
    ring.position.set(m.x, m.y, 0.021);
    body.add(ring);
    return { stem, tip };
  });

  const floor = new Mesh(new PlaneGeometry(8, 8), new ShadowMaterial({ opacity: 0.17 }));
  floor.receiveShadow = true;
  const S = 0.22;
  const grid = floorGrid(S, 11, host);
  scene.add(floor, grid);
  const c = sun.shadow.camera;
  c.left = c.bottom = -0.5;
  c.right = c.top = 0.5;
  c.near = 0.4;
  c.far = 5;
  c.updateProjectionMatrix();
  sun.position.set(-0.7, -0.6, 2.2);

  if (still) {
    now = { ...REST, pitch: 0.65, roll: -0.65 };
    for (let i = 0; i < 40; i++) f.step(1 / 240, now);
  }
  const pose = (dt: number) => {
    body.rotation.set(f.roll, f.pitch, f.yaw, "ZYX");
    // la altura se enseña con el suelo, para no perder el dron de vista
    const h = 0.3 * Math.tanh(f.pos[2] / 1.6);
    f.pos[2] -= f.pos[2] * dt * 0.25;
    body.position.z = h * 0.35;
    floor.position.z = grid.position.z = -0.36 - h * 0.65;
    grid.position.x = -((((f.pos[0] * 0.3) % S) + S) % S);
    grid.position.y = -((((f.pos[1] * 0.3) % S) + S) % S);
    drone.rotors.forEach((r, i) => (r.spin.rotation.z += r.dir * dt * 15 * Math.sqrt(f.thrust[i] / HOVER)));
    arrows.forEach((a, i) => {
      const l = Math.max(0.018, 0.085 * (1 + 2.6 * (f.thrust[i] / HOVER - 1)));
      a.stem.scale.z = l;
      a.tip.position.z = l;
    });
    const fov = (camera.fov * Math.PI) / 360;
    const R = Math.max(0.2 / Math.tan(fov), 0.235 / (Math.tan(fov) * camera.aspect)) + 0.14;
    camera.position.set(Math.cos(az) * Math.cos(el) * R, Math.sin(az) * Math.cos(el) * R, 0.0 + Math.sin(el) * R);
    camera.lookAt(0, 0, 0.0);
    since += dt;
    const next = explain(now, f);
    if (next !== line && since > (held ? 0.15 : 0.45)) {
      line = next;
      since = 0;
    }
    tell({ sticks: now, demo, say: line, thrust: f.thrust });
  };
  const off = orbit(host, (dx, dy) => {
    az -= dx * 0.007;
    el = Math.min(1.3, Math.max(0.08, el + dy * 0.005));
    stage.wake();
  });

  return {
    /** Una parte de los mandos; held: la persona los tiene cogidos. */
    set(s: Partial<Sticks>, keep: boolean) {
      if (demo) hand = { ...REST };
      demo = still = false;
      quiet = 0;
      held = keep;
      hand = { ...hand, ...s };
      stage.wake();
    },
    stop() {
      off();
      stage.stop();
    },
  };
}