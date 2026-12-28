/**
 * Fichas de proyecto. Cada archivo de content/projects es un proyecto; solo lo publicado llega aquí
 * (los borradores viven en Montyforge Cloud, nunca en este repositorio). Se validan al compilar.
 */
import fs from "node:fs";
import path from "node:path";

import { cache as perRequest } from "react";

import { repoTitles } from "../config/montyforge";
import { DATES, Lang } from "./idioma";
import { lang, localize, n, t } from "./texto";

export const STATUS = {
  "in-use": "In use",
  "in-development": "In development",
  experiment: "Experiment",
  completed: "Completed",
  archived: "Archived",
} as const;

export type Status = keyof typeof STATUS;

export type Image = {
  src: string;
  alt: string;
  width: number;
  height: number;
  kind?: "photo" | "render" | "simulation";
  /** Color propio de la imagen: se ve entera, sin recortar, sobre ese fondo. */
  fondo?: string;
};
export type Video = {
  src: string;
  poster: string;
  title: string;
  /** Nombre en la biblioteca, si el título es una invitación («Watch the film»). */
  name?: string;
  width: number;
  height: number;
};
export type Model = { src: string; poster: string; title: string; /** Otra imagen previa, para la biblioteca. */ thumb?: string };
export type Figure = {
  value: string;
  label: string;
  source: { label: string; url?: string };
};

export type Project = {
  slug: string;
  title: string;
  status: Status;
  visibility: "private" | "draft" | "published";
  owner: "mine" | "company" | "shared";
  license: string;
  dates: { start: string; end: string | null };
  role: string;
  collaborators: string[];
  tagline: string;
  summary: string;
  cover: Image;
  /** Segunda portada, al lado de la primera en Work. */
  cover2?: Image;
  section?: "work" | "lab";
  order?: number;
  featured?: boolean;
  hero?: { video: string; videoSmall: string; poster: string };
  sequence?: {
    frames: string;
    count: number;
    width: number;
    height: number;
    alt: string;
    /** Gestos de la secuencia: hasta qué parte del recorrido (0 a 1) dura cada uno. */
    stages?: { until: number; value: string; label: string }[];
  };
  keyFigures?: Figure[];
  problem?: string;
  contribution?: string;
  how?: { title: string; text: string }[];
  results?: { text: string; figures?: Figure[] };
  gallery?: Image[];
  videos?: Video[];
  models?: Model[];
  repos?: string[];
  documents?: { title: string; url: string }[];
  press?: {
    outlet: string;
    date: string;
    title: string;
    lang?: string;
    translation?: string;
    url: string;
  }[];
  quote?: {
    text: string;
    lang?: string;
    translation?: string;
    author: string;
    url: string;
  };
};

export type Repo = {
  name: string;
  url: string;
  description: string;
  language: string;
  updated: string;
};

const ROOT = /*turbopackIgnore: true*/ process.cwd();
/** Las pruebas apuntan aquí a otra carpeta (50 proyectos de mentira, etc.) sin tocar la real. */
const DIR = path.resolve(/*turbopackIgnore: true*/ 
  ROOT,
  process.env.CONTENT_DIR || path.join(/*turbopackIgnore: true*/ "content", "projects"),
);
const PUBLIC = path.join(/*turbopackIgnore: true*/ ROOT, "public");

function check(file: string, p: Project): string[] {
  const errors: string[] = [];
  const need = (ok: unknown, what: string) => {
    if (!ok) errors.push(`${file}: ${what}`);
  };
  const asset = (src: string | undefined, what: string) => {
    need(
      src && src.startsWith("/") && fs.existsSync(path.join(/*turbopackIgnore: true*/ PUBLIC, src)),
      `${what}: falta el archivo ${src}`,
    );
  };
  const image = (i: Image | undefined, what: string) => {
    asset(i?.src, what);
    need(i?.alt, `${what}: falta el texto alternativo`);
    need(i?.width && i?.height, `${what}: faltan las medidas`);
  };

  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug ?? ""), "slug no válido");
  need(`${p.slug}.json` === file, "el nombre del archivo debe ser el slug");
  for (const k of ["title", "role", "tagline", "summary", "license"] as const)
    need(typeof p[k] === "string" && p[k].trim(), `falta ${k}`);
  need(p.status in STATUS, "estado no válido");
  need(["mine", "company", "shared"].includes(p.owner), "falta owner");
  need(p.visibility === "published", "solo lo publicado puede estar aquí");
  need(/^\d{4}(-\d{2})?$/.test(p.dates?.start ?? ""), "falta dates.start");
  need(Array.isArray(p.collaborators), "collaborators debe ser una lista");
  image(p.cover, "cover");
  if (p.cover2) image(p.cover2, "cover2");
  for (const f of [...(p.keyFigures ?? []), ...(p.results?.figures ?? [])])
    need(f.value && f.label && f.source?.label, `cifra sin fuente: ${f.value}`);
  p.gallery?.forEach((g, i) => image(g, `gallery[${i}]`));
  need(new Set(p.gallery?.map((g) => g.src)).size === (p.gallery?.length ?? 0), "imagen repetida en la galería");
  p.videos?.forEach((v, i) => {
    asset(v.src, `videos[${i}]`);
    asset(v.poster, `videos[${i}].poster`);
    need(v.title && v.width && v.height, `videos[${i}]: título y medidas`);
  });
  p.models?.forEach((m, i) => {
    asset(m.src, `models[${i}]`);
    asset(m.poster, `models[${i}].poster`);
  });
  if (p.hero)
    for (const s of Object.values(p.hero)) asset(s, "hero");
  if (p.sequence)
    asset(`${p.sequence.frames}00.webp`, "sequence.frames");
  return errors;
}

let cache: Project[] | null = null;

function raw(): Project[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const errors: string[] = [];
  const list = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((file) => {
      const p = JSON.parse(
        fs.readFileSync(path.join(/*turbopackIgnore: true*/ DIR, file), "utf8").replace(/^\uFEFF/, ""),
      ) as Project;
      if (p.visibility === "published") errors.push(...check(file, p));
      return p;
    })
    .filter((p) => p.visibility === "published");
  if (errors.length)
    throw new Error(`Fichas incompletas, no se publica:\n${errors.join("\n")}`);
  cache = list.sort(
    (a, b) => (a.order ?? 100) - (b.order ?? 100) || a.title.localeCompare(b.title),
  );
  return cache;
}

/** Las fichas en el idioma de la página; lo que ya está escrito en ese idioma va sin traducir. */
const translated = perRequest((now: Lang) => {
  if (now === "en") return raw();
  const own = <X extends { lang?: string; translation?: string }>(x: X): X => ({
    ...x,
    translation: x.lang === now || !x.translation ? undefined : t(x.translation),
  });
  return raw().map(({ quote, press, ...p }): Project => ({
    ...localize(p),
    quote: quote && { ...own(quote), author: t(quote.author) },
    press: press?.map(own),
  }));
});
export const projects = () => translated(lang());

export const project = (slug: string) => projects().find((p) => p.slug === slug);

const inLab = (p: Project) =>
  (p.section ??
    (p.status === "in-development" || p.status === "experiment"
      ? "lab"
      : "work")) === "lab";

/** Con menos de 3 proyectos, el Lab no tiene sitio propio: van dentro de Work. */
export const MIN_PIECES = 3;

export function sections() {
  const all = projects();
  const work = all.filter((p) => !inLab(p));
  const lab = all.filter(inLab);
  return { work, lab, showLab: lab.length >= MIN_PIECES };
}

export function repos(): Repo[] {
  return JSON.parse(
    fs.readFileSync(path.join(/*turbopackIgnore: true*/ ROOT, "content", "github.json"), "utf8"),
  ) as Repo[];
}

export type Item = {
  key: string;
  type: "model" | "code" | "data" | "video" | "image";
  title: string;
  /** Qué es y para qué sirve, en una frase cada cosa. */
  note: string;
  format: string;
  size: string;
  url: string;
  github: boolean;
  tag?: "Footage" | "Animation" | "Simulation";
  model?: Model;
};

const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
const local = (url: string) => size(fs.statSync(path.join(/*turbopackIgnore: true*/ PUBLIC, url)).size);

/** Biblioteca, por proyecto: lo descrito en content/library.json más lo que traiga cada ficha y no esté descrito. */
export function library(): { project: Project; items: Item[] }[] {
  type Loose = Pick<Item, "type" | "title" | "note" | "format" | "url" | "tag"> & { project: string; bytes?: number };
  const loose = JSON.parse(
    fs.readFileSync(path.join(/*turbopackIgnore: true*/ ROOT, "content", "library.json"), "utf8"),
  ) as Loose[];
  return projects()
    .map((p) => {
      const listed = loose.filter((x) => x.project === p.slug).map((x): Item => ({
        ...x,
        title: t(x.title),
        note: t(x.note),
        key: x.url,
        size: n(x.bytes ? size(x.bytes) : local(x.url)),
        github: x.url.startsWith("https://github.com/"),
        model: p.models?.find((m) => m.src === x.url),
      }));
      const own = (type: Item["type"], url: string, title: string, model?: Model): Item[] =>
        listed.some((x) => x.url === url)
          ? []
          : [{ key: url, type, title, note: "", format: path.extname(url).slice(1).toUpperCase(), size: n(local(url)), url, github: false, model }];
      return {
        project: p,
        items: [
          ...listed,
          ...(p.models ?? []).flatMap((m) => own("model", m.src, m.title, m)),
          ...(p.videos ?? []).flatMap((v) => own("video", v.src, v.name ?? v.title)),
          ...(p.gallery ?? []).flatMap((g) => own("image", g.src, g.alt)),
        ],
      };
    })
    .filter((x) => x.items.length > 0);
}

/** Nombre presentable de un repositorio; el de GitHub no se toca. */
export const repoTitle = (name: string) =>
  (repoTitles[name] && t(repoTitles[name])) ?? name.split("/")[1].replaceAll("_", " ");

export const year = (d: string) => d.slice(0, 4);

export function period(p: Project) {
  const start = year(p.dates.start);
  if (!p.dates.end) return t("{0} to now", start);
  const end = year(p.dates.end);
  return start === end ? start : t("{0} to {1}", start, end);
}

export function month(d: string) {
  if (d.length < 7) return d;
  return new Date(`${d}-01T00:00:00Z`).toLocaleDateString(DATES[lang()], {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
