"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useMemo } from "react";

import { Arg, bare, CODE, Lang, LANGS, local, NAME, num, say, Words } from "@/lib/idioma";

const Now = createContext<{ lang: Lang; words: Words }>({ lang: "en", words: {} });

export function Idioma({ lang, words, children }: { lang: Lang; words: Words; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, words }), [lang, words]);
  return <Now.Provider value={value}>{children}</Now.Provider>;
}

export function useT() {
  const { lang, words } = useContext(Now);
  return useMemo(
    () => ({ lang, t: (text: string, ...args: Arg[]) => say(lang, words, text, args), n: (v: Arg) => num(lang, v) }),
    [lang, words],
  );
}

/** Enlace interno que no cambia de idioma. */
export function Link({ href, ...rest }: Omit<React.ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink {...rest} href={local(useContext(Now).lang, href)} />;
}

/** EN, ES, NO: la misma página en otro idioma. Se carga entera, para que cambie también el idioma del documento. */
export function Langs() {
  const { lang } = useT();
  const path = bare(usePathname());
  return (
    <div className="idiomas" role="group" aria-label={{ en: "Language", es: "Idioma", no: "Språk" }[lang]}>
      {LANGS.map((l) => (
        <a key={l} href={local(l, path)} hrefLang={CODE[l]} lang={CODE[l]} aria-label={`${l.toUpperCase()}, ${NAME[l]}`} aria-current={l === lang || undefined}>
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  );
}
