/** Textos de las páginas en el idioma que toca. Solo en el servidor; en el navegador, components/idioma.tsx. */
import type { Metadata } from "next";
import { cache } from "react";

import { CLIENTE } from "@/content/idiomas/cliente";
import { WEB } from "@/content/idiomas/web";

import { Arg, CODE, Lang, LANGS, local, num, say, Words } from "./idioma";

const column = (list: readonly (readonly [string, string, string])[], lang: Lang): Words =>
  lang === "en" ? {} : Object.fromEntries(list.map((x) => [x[0], x[lang === "es" ? 1 : 2]]));

/** Lo que necesitan los botones y las demos: viaja con la página. */
export const CLIENT: Record<Lang, Words> = { en: {}, es: column(CLIENTE, "es"), no: column(CLIENTE, "no") };
const ALL: Record<Lang, Words> = {
  en: {},
  es: { ...column(WEB, "es"), ...CLIENT.es },
  no: { ...column(WEB, "no"), ...CLIENT.no },
};

const now = cache(() => ({ lang: "en" as Lang }));

/** Cada página lo llama al empezar: fija el idioma de todo lo que pinta. */
export async function idioma(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  return (now().lang = LANGS.find((l) => l === lang) ?? "en");
}
export const lang = () => now().lang;

export const t = (text: string, ...args: Arg[]) => {
  const l = lang();
  if (process.env.FALTAN && l !== "en" && !(text in ALL[l])) console.log(`FALTA\t${l}\t${text}`);
  return say(l, ALL[l], text, args);
};
export const n = (v: Arg) => num(lang(), v);

/** Traduce los textos de una ficha; direcciones, archivos y nombres propios se quedan como están. */
const KEEP = /^(src|url|poster|thumb|slug|lang|status|visibility|owner|license|outlet|repos|frames|fondo|kind|section|start|end|date|type|key|project)$/;
export function localize<V>(value: V, key = ""): V {
  if (typeof value === "string") return (KEEP.test(key) || !/[A-Za-z]{2}|\d[.,]\d/.test(value) ? value : t(value)) as V;
  if (Array.isArray(value)) return (KEEP.test(key) ? value : value.map((v) => localize(v))) as V;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, k)])) as V;
  return value;
}

/** La misma página en los tres idiomas, para los buscadores. */
export const alternates = (path: string): Metadata["alternates"] => ({
  canonical: local(lang(), path),
  languages: { ...Object.fromEntries(LANGS.map((l) => [CODE[l], local(l, path)])), "x-default": path },
});
export const meta = (title: string, description: string, path: string): Metadata => ({
  title: t(title),
  description: t(description),
  alternates: alternates(path),
});
