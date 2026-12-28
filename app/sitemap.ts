import type { MetadataRoute } from "next";

import { sitio } from "@/config/montyforge";
import { CODE, Lang, LANGS, local } from "@/lib/idioma";
import { library, MIN_PIECES, projects, sections } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/work",
    ...(sections().showLab ? ["/lab"] : []),
    ...(library().flatMap((x) => x.items).length >= MIN_PIECES ? ["/library"] : []),
    "/cloud",
    "/about",
    "/contact",
    ...projects().map((p) => `/work/${p.slug}`),
  ];
  const full = (l: Lang, p: string) => `${sitio.url}${local(l, p) === "/" ? "" : local(l, p)}`;
  return paths.flatMap((p) =>
    LANGS.map((l) => ({
      url: full(l, p),
      priority: p === "/" ? 1 : p.startsWith("/work") ? 0.8 : 0.6,
      alternates: { languages: Object.fromEntries(LANGS.map((x) => [CODE[x], full(x, p)])) },
    })),
  );
}
