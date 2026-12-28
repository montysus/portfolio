/** Los tres idiomas de la web. El inglés va en la raíz; español y noruego, en /es y /no. */
export const LANGS = ["en", "es", "no"] as const;
export type Lang = (typeof LANGS)[number];

/** Código para el navegador y los buscadores: el noruego de la web es bokmål. */
export const CODE: Record<Lang, string> = { en: "en", es: "es", no: "nb" };
export const NAME: Record<Lang, string> = { en: "English", es: "Español", no: "Norsk" };
export const DATES: Record<Lang, string> = { en: "en-GB", es: "es-ES", no: "nb-NO" };

export type Words = Record<string, string>;
export type Arg = string | number;
export type T = (text: string, ...args: Arg[]) => string;

/** Coma decimal en español y en noruego. */
export const num = (lang: Lang, v: Arg) => (lang === "en" ? String(v) : String(v).replace(/(\d)\.(\d)/g, "$1,$2"));

/** Los huecos {0}, {1}… se rellenan en su sitio, que cambia de un idioma a otro. */
export const say = (lang: Lang, words: Words, text: string, args: Arg[]) =>
  args.reduce<string>((s, a, i) => s.replace(`{${i}}`, num(lang, a)), words[text] ?? text);

/** La misma página en otro idioma. Los archivos y las webs de fuera no cambian. */
export const local = (lang: Lang, href: string) =>
  lang === "en" || !href.startsWith("/") || /^\/(p|brand)\//.test(href) ? href : `/${lang}${href === "/" ? "" : href}`;

/** La ruta sin su idioma: /es/work y /work son la misma página. */
export const bare = (path: string) => path.replace(/^\/(en|es|no)(?=\/|$)/, "") || "/";
