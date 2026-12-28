/**
 * Visor 3D propio (WebGL2), sin dependencias. Formato MFM1, el que genera el Publicador:
 * "MFM1" (o "MFM2", con un tono por vértice al final), u32 vértices, u32 triángulos, f32 min[3], f32 paso, u16 posiciones[v*3], (relleno a 4), u32 índices[t*3].
 */
const VERT = `#version 300 es
in vec3 p; in float g; uniform mat4 m; out vec3 v; out float z; out float s;
void main(){ vec4 q = m * vec4(p,1.); v = q.xyz; z = p.z; s = g; gl_Position = vec4(q.x, q.y, q.z * .25, 1.); }`;
const FRAG = `#version 300 es
precision highp float; in vec3 v; in float z; in float s; out vec4 c; uniform float corte; uniform float resto;
void main(){ if (resto > .5 ? z <= corte : z > corte) discard; vec3 n = normalize(cross(dFdx(v), dFdy(v)));
  float l = .18 + .62 * abs(dot(n, normalize(vec3(.3,.55,.8)))) + .2 * abs(dot(n, normalize(vec3(-.7,.1,.4))));
  if (resto > .5) { c = vec4(vec3(l * s) * .16, .16); return; }
  float borde = smoothstep(corte - .012, corte, z) * step(corte, .99);
  c = vec4(vec3(mix(l * s, 1., borde)), 1.); }`;

export async function open(canvas: HTMLCanvasElement, url: string) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!gl) throw new Error("WebGL2");
  const res = await fetch(url);
  if (!res.ok) throw new Error(String(res.status));
  const buf = await res.arrayBuffer();
  const head = new DataView(buf);
  const kind = head.getUint32(0, false);
  if (kind !== 0x4d464d31 && kind !== 0x4d464d32) throw new Error("MFM");
  const nv = head.getUint32(4, true);
  const nt = head.getUint32(8, true);
  const min = [0, 1, 2].map((k) => head.getFloat32(12 + k * 4, true));
  const step = head.getFloat32(24, true);
  const quant = new Uint16Array(buf, 28, nv * 3);
  const index = new Uint32Array(buf, 28 + Math.ceil((nv * 6) / 4) * 4, nt * 3);

  const tone = new Float32Array(nv).fill(1);
  if (kind === 0x4d464d32) {
    const raw = new Uint8Array(buf, 28 + Math.ceil((nv * 6) / 4) * 4 + nt * 12, nv);
    for (let i = 0; i < nv; i++) tone[i] = 0.42 + (raw[i] / 255) * 0.58;
  }

  const max = [0, 0, 0];
  for (let i = 0; i < quant.length; i++) max[i % 3] = Math.max(max[i % 3], quant[i]);
  const size = max.map((m) => m * step);
  const radius = Math.hypot(...size) / 2 || 1;
  const pos = new Float32Array(nv * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = (quant[i] * step - size[i % 3] / 2) / radius;
  void min;

  const program = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.bindAttribLocation(program, 1, "g");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("shader");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, tone, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  const uM = gl.getUniformLocation(program, "m");
  const uC = gl.getUniformLocation(program, "corte");
  const uR = gl.getUniformLocation(program, "resto");
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let cut = 9;

  // Los modelos de impresión y CAD suelen venir con Z hacia arriba.
  let yaw = -0.15;
  let pitch = 1.95; // la Z del modelo, hacia arriba
  let zoom = canvas.clientWidth < canvas.clientHeight ? 1.05 : 1.25; // en vertical, los brazos llegan justos a los lados
  let raf = 0;

  const draw = () => {
    raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const sx = zoom * Math.min(1, h / w);
    const sy = zoom * Math.min(1, w / h);
    const [cy, syw] = [Math.cos(yaw), Math.sin(yaw)];
    const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
    // escala * giroX(pitch) * giroZ(yaw), por columnas
    gl.uniformMatrix4fv(uM, false, [
      sx * cy, sy * cp * syw, -sp * syw, 0,
      -sx * syw, sy * cp * cy, -sp * cy, 0,
      0, sy * sp, cp, 0,
      0, 0, 0, 1,
    ]);
    gl.uniform1f(uC, cut);
    gl.uniform1f(uR, 0);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_INT, 0);
    if (cut > 1) return;
    // lo que falta por imprimir, en transparente: primero la profundidad, luego una sola capa de color
    gl.uniform1f(uR, 1);
    gl.colorMask(false, false, false, false);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_INT, 0);
    gl.colorMask(true, true, true, true);
    gl.enable(gl.BLEND);
    gl.depthFunc(gl.EQUAL);
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_INT, 0);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.BLEND);
  };
  const paint = () => {
    raf ||= requestAnimationFrame(draw);
  };

  const fingers = new Map<number, { x: number; y: number }>();
  const spread = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const clamp = (z: number) => Math.min(5, Math.max(0.3, z));
  const down = (e: PointerEvent) => {
    e.preventDefault(); // si no, arrastrar selecciona el texto de la pagina
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const moved = (e: PointerEvent) => {
    const last = fingers.get(e.pointerId);
    if (!last) return;
    if (fingers.size === 2) {
      const before = spread();
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      zoom = clamp(zoom * (spread() / (before || 1)));
    } else {
      yaw += (e.clientX - last.x) * 0.01;
      pitch += (e.clientY - last.y) * 0.01;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    paint();
  };
  const up = (e: PointerEvent) => fingers.delete(e.pointerId);
  const wheel = (e: WheelEvent) => {
    if (!e.ctrlKey) return; // la rueda sola sigue moviendo la pagina; con Ctrl o pellizco, acerca
    e.preventDefault();
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.008));
    paint();
  };
  const key = (e: KeyboardEvent) => {
    const k: Record<string, () => void> = {
      ArrowLeft: () => (yaw -= 0.2),
      ArrowRight: () => (yaw += 0.2),
      ArrowUp: () => (pitch -= 0.2),
      ArrowDown: () => (pitch += 0.2),
      "+": () => (zoom = clamp(zoom * 1.2)),
      "-": () => (zoom = clamp(zoom / 1.2)),
    };
    if (!k[e.key]) return;
    e.preventDefault();
    k[e.key]();
    paint();
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", moved);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", wheel, { passive: false });
  canvas.addEventListener("keydown", key);
  const size_ = new ResizeObserver(paint);
  size_.observe(canvas);
  canvas.hidden = false;
  paint();

  const stop = () => {
    size_.disconnect();
    cancelAnimationFrame(raf);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", moved);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
    canvas.removeEventListener("wheel", wheel);
    canvas.removeEventListener("keydown", key);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  /** De 0 (nada) a 1 (entero): corta la pieza a esa altura, como las capas de una impresora. */
  const cutAt = (u: number) => {
    const half = size[2] / 2 / radius;
    cut = u >= 1 ? 9 : -half + u * 2 * half;
    paint();
  };
  const turn = (d: number) => {
    yaw += d;
    paint();
  };
  return { stop, cutAt, turn, height: size[2] };
}
