// Pone o quita en la web un paquete preparado por el Publicador.
//   node scripts/publicar.mjs <carpeta-del-paquete>     aplica paquete.json
//   node scripts/publicar.mjs --info                    lo que hay en la web y los repositorios públicos
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FICHAS = path.join(RAIZ, "content", "projects");
const CUENTAS = ["MontyC0de", "montysus"];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ARCHIVO = /^pub-[a-z0-9-]+\.(jpg|mp4|bin|png)$/;
const LISTAS = ["gallery", "videos", "models"];

const lee = (f) => JSON.parse(readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
const escribe = (f, v) => writeFileSync(f, JSON.stringify(v, null, 2) + "\n");

async function info() {
  const proyectos = readdirSync(FICHAS)
    .filter((f) => f.endsWith(".json"))
    .map((f) => lee(path.join(FICHAS, f)))
    .map((p) => ({ slug: p.slug, titulo: p.title }));
  const repos = [];
  for (const cuenta of CUENTAS) {
    try {
      const r = await fetch(`https://api.github.com/users/${cuenta}/repos?per_page=100&sort=updated`, {
        headers: { "User-Agent": "publicador", Accept: "application/vnd.github+json" },
      });
      if (!r.ok) continue;
      for (const x of await r.json())
        if (x.private === false && !x.fork) repos.push({ nombre: x.full_name, descripcion: x.description ?? "" });
    } catch {
      /* sin GitHub se publica igual, solo que sin lista de repositorios */
    }
  }
  console.log(JSON.stringify({ proyectos, repos }));
}

function aplica(dir) {
  const p = lee(path.join(dir, "paquete.json"));
  if (p.version !== 1 || !SLUG.test(p.slug ?? "") || !/^[A-Za-z0-9_-]{8,24}$/.test(p.id ?? "")) throw new Error("Paquete no válido");
  const marca = `pub-${createHash("sha256").update(p.id).digest("hex").slice(0, 6)}-`;
  const ficha = path.join(FICHAS, `${p.slug}.json`);
  const media = path.join(RAIZ, "public", "p", p.slug);
  const suyo = (src) => typeof src === "string" && src.startsWith(`/p/${p.slug}/${marca}`);
  const quitaMedia = () => {
    if (!existsSync(media)) return;
    for (const f of readdirSync(media)) if (f.startsWith(marca)) rmSync(path.join(media, f));
    if (!readdirSync(media).length) rmdirSync(media);
  };

  if (p.accion === "retirar") {
    if (existsSync(ficha)) {
      const c = lee(ficha);
      if (c.publisher === p.id) rmSync(ficha);
      else {
        const puesto = c.added?.[p.id] ?? {};
        for (const k of LISTAS) if (c[k]) c[k] = c[k].filter((x) => !suyo(x.src));
        if (c.repos) c.repos = c.repos.filter((x) => !(puesto.repos ?? []).includes(x));
        if (c.documents) c.documents = c.documents.filter((x) => !(puesto.documents ?? []).includes(x.url));
        for (const k of [...LISTAS, "repos", "documents"]) if (c[k] && !c[k].length) delete c[k];
        if (c.added) delete c.added[p.id];
        if (c.added && !Object.keys(c.added).length) delete c.added;
        escribe(ficha, c);
      }
    }
    quitaMedia();
    return `retirado ${p.slug}`;
  }

  if (p.accion !== "publicar") throw new Error("Orden desconocida");
  if (p.nuevo && existsSync(ficha) && lee(ficha).publisher !== p.id) throw new Error(`Ya existe la página ${p.slug}`);
  if (!p.nuevo && !existsSync(ficha)) throw new Error(`El proyecto ${p.slug} ya no está en la web`);
  quitaMedia();
  if (p.archivos.length) mkdirSync(media, { recursive: true });
  for (const f of p.archivos) {
    if (!ARCHIVO.test(f) || !f.startsWith(marca)) throw new Error(`Archivo no permitido: ${f}`);
    copyFileSync(path.join(dir, f), path.join(media, f));
  }

  if (p.nuevo) {
    escribe(ficha, { ...p.ficha, slug: p.slug, publisher: p.id });
  } else {
    const c = lee(ficha);
    const puesto = { repos: [], documents: [] };
    for (const k of LISTAS) {
      const nuevos = p.anadir[k] ?? [];
      const lista = [...(c[k] ?? []).filter((x) => !suyo(x.src)), ...nuevos];
      if (lista.length) c[k] = lista;
    }
    for (const r of p.anadir.repos ?? [])
      if (!(c.repos ?? []).includes(r)) {
        c.repos = [...(c.repos ?? []), r];
        puesto.repos.push(r);
      }
    for (const d of p.anadir.documents ?? [])
      if (!(c.documents ?? []).some((x) => x.url === d.url)) {
        c.documents = [...(c.documents ?? []), d];
        puesto.documents.push(d.url);
      }
    c.added = { ...c.added, [p.id]: puesto };
    escribe(ficha, c);
  }
  return `publicado ${p.slug}`;
}

const arg = process.argv[2];
if (arg === "--info") await info();
else if (arg) console.log(aplica(path.resolve(arg)));
else {
  console.error("Uso: node scripts/publicar.mjs <carpeta> | --info");
  process.exit(2);
}
