import {
  BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, RingGeometry,
} from "three";

import { MOTORS } from "./mixer";

export type Geos = Record<string, BufferGeometry>;

export async function unzip(url: string) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(String(res.status));
  const raw = await res.arrayBuffer();
  const zipped = new Uint8Array(raw, 0, 2);
  if (zipped[0] !== 0x1f || zipped[1] !== 0x8b) return raw; // el servidor ya lo abrio
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

let cache: Promise<Geos> | undefined;

/** Las piezas del dron, del modelo CAD del proyecto: posiciones de 16 bits, normales en octaedro, un color por tramo. */
export function load() {
  cache ??= unzip("/p/autonomous-uav/drone.bin").then((buf) => {
    const size = new DataView(buf).getUint32(0, true);
    const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size))) as { n: string; v: number; i: number; min: number[]; step: number; c: [number, number[]][] }[];
    let at = 4 + size;
    const next = (bytes: number) => {
      const from = at;
      at += Math.ceil(bytes / 4) * 4;
      return from;
    };
    const out: Geos = {};
    for (const h of head) {
      const q = new Uint16Array(buf, next(h.v * 6), h.v * 3);
      const o = new Int8Array(buf, next(h.v * 2), h.v * 2);
      const idx = new Uint16Array(buf, next(h.i * 2), h.i);
      const pos = new Float32Array(h.v * 3);
      const nor = new Float32Array(h.v * 3);
      const col = new Float32Array(h.v * 3);
      for (let i = 0; i < pos.length; i++) pos[i] = q[i] * h.step + h.min[i % 3];
      for (let i = 0; i < h.v; i++) {
        let [x, y] = [o[i * 2] / 127, o[i * 2 + 1] / 127];
        const z = 1 - Math.abs(x) - Math.abs(y);
        if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (y >= 0 ? 1 : -1)];
        const l = Math.hypot(x, y, z) || 1;
        nor.set([x / l, y / l, z / l], i * 3);
      }
      let k = 0;
      const c = new Color();
      for (const [n, rgb] of h.c) {
        c.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, "srgb");
        for (let i = 0; i < n; i++, k++) col.set([c.r, c.g, c.b], k * 3);
      }
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(pos, 3));
      g.setAttribute("normal", new BufferAttribute(nor, 3));
      g.setAttribute("color", new BufferAttribute(col, 3));
      g.setIndex(new BufferAttribute(idx, 1));
      out[h.n] = g;
    }
    return out;
  });
  cache.catch(() => (cache = undefined));
  return cache;
}

export const BODY = ["frame", "fc", "cage", "pi", "gps", "radio", "gear", "battery"] as const;

export function build(geos: Geos, material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.12, envMapIntensity: 1.15 })) {
  const all = new Group();
  const parts: Record<string, Group> = {};
  const add = (g: Group, name: string) => {
    const m = new Mesh(geos[name], material);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  for (const n of BODY) {
    parts[n] = new Group();
    add(parts[n], n);
    all.add(parts[n]);
  }
  const blur = new MeshBasicMaterial({ color: "#101113", transparent: true, opacity: 0.1, depthWrite: false, side: 2 });
  const rotors = MOTORS.map((m) => {
    const g = new Group();
    g.position.set(m.x, m.y, 0);
    add(g, "stator");
    const spin = new Group();
    add(spin, "bell");
    const prop = add(spin, m.spin > 0 ? "ccw" : "cw");
    prop.position.z = 0.017;
    const disc = new Mesh(new RingGeometry(0.012, 0.064, 48), blur);
    disc.position.z = 0.021;
    g.add(spin, disc);
    all.add(g);
    return { g, spin, disc, dir: m.spin };
  });
  return { all, parts, rotors, material };
}