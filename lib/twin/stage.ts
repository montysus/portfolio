import { BufferAttribute, BufferGeometry, Color, DirectionalLight, LineBasicMaterial, LineSegments, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Escena compartida: luz de estudio, tamaño, y un bucle que solo gasta cuando se ve y algo se mueve. */
export class Stage {
  scene = new Scene();
  camera = new PerspectiveCamera(30, 1, 0.02, 400);
  renderer: WebGLRenderer;
  sun = new DirectionalLight("#ffffff", 1.6);
  w = 1;
  h = 1;
  ratio: number;
  dirty = true;
  onResize = () => {};
  private raf = 0;
  private last = 0;
  private slow = 0;
  private seen = false;
  private watch: IntersectionObserver;
  private fit: ResizeObserver;

  /** tick devuelve true mientras haya que seguir pintando. */
  constructor(private host: HTMLElement, private tick: (dt: number) => boolean) {
    const small = window.matchMedia("(max-width: 800px)").matches;
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.ratio = Math.min(Math.max(window.devicePixelRatio, 1.5), 2); // en pantallas normales, bordes mas finos
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    const pm = new PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.85;
    pm.dispose();
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024);
    this.sun.shadow.radius = 6;
    this.scene.add(this.sun, this.sun.target);
    this.camera.up.set(0, 0, 1);
    host.append(this.renderer.domElement);
    this.fit = new ResizeObserver(() => this.resize());
    this.fit.observe(host);
    this.watch = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      this.last = 0;
      this.wake();
    });
    this.watch.observe(host);
    this.resize();
  }

  resize() {
    this.w = this.host.clientWidth || 1;
    this.h = this.host.clientHeight || 1;
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
    this.onResize();
    this.wake();
  }

  wake = () => {
    this.dirty = true;
    if (!this.raf && this.seen) this.raf = requestAnimationFrame(this.frame);
  };

  private frame = (now: number) => {
    this.raf = 0;
    if (!this.seen) return;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0;
    this.last = now;
    // si el aparato no llega, se baja la nitidez antes que la fluidez
    this.slow = dt > 0.024 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 24 && this.ratio > 1) {
      this.slow = 0;
      this.ratio = Math.max(1, this.ratio - 0.35);
      this.renderer.setPixelRatio(this.ratio);
      this.renderer.setSize(this.w, this.h, false);
    }
    const more = this.tick(dt);
    if (more || this.dirty) this.renderer.render(this.scene, this.camera);
    this.dirty = false;
    if (more) this.raf = requestAnimationFrame(this.frame);
    else this.last = 0;
  };

  stop() {
    cancelAnimationFrame(this.raf);
    this.seen = false;
    this.watch.disconnect();
    this.fit.disconnect();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

/** Girar la vista arrastrando de lado (el gesto vertical sigue moviendo la página) y con las flechas. */
export function orbit(host: HTMLElement, turn: (dx: number, dy: number) => void) {
  let from: [number, number] | null = null;
  const down = (e: PointerEvent) => {
    from = [e.clientX, e.clientY];
    host.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!from) return;
    turn(e.clientX - from[0], e.pointerType === "touch" ? 0 : e.clientY - from[1]);
    from = [e.clientX, e.clientY];
  };
  const up = () => (from = null);
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (!d) return;
    e.preventDefault();
    turn(d[0], d[1]);
  };
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  host.addEventListener("keydown", key);
  return () => {
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerup", up);
    host.removeEventListener("pointercancel", up);
    host.removeEventListener("keydown", key);
  };
}

export const ease = (t: number, a: number, b: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * u * (10 - 15 * u + 6 * u * u);
};
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** Cuadrícula del suelo que se pierde en el fondo de su sección, sin borde. */
export function floorGrid(cell: number, cells: number, host: HTMLElement) {
  const paper = new Color(getComputedStyle(host).getPropertyValue("--fondo").trim() || "#e6e7e9");
  const ink = paper.clone().multiplyScalar(0.66);
  const pos: number[] = [];
  const col: number[] = [];
  const put = (x: number, y: number) => {
    pos.push(x * cell, y * cell, 0);
    const c = ink.clone().lerp(paper, Math.min(1, (Math.hypot(x, y) / cells) ** 1.4));
    col.push(c.r, c.g, c.b);
  };
  for (let i = -cells; i <= cells; i++)
    for (let j = -cells; j < cells; j++) {
      put(i, j);
      put(i, j + 1);
      put(j, i);
      put(j + 1, i);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  return new LineSegments(g, new LineBasicMaterial({ vertexColors: true, toneMapped: false }));
}