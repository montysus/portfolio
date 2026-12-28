import Image from "next/image";

import { Project } from "@/lib/content";

import { Figures, statusLine } from "../blocks";
import { Film } from "../film";
import { HeroVideo } from "../hero-video";
import { Model } from "../model";
import { Data, Pair, Press, Quote } from "../record";
import { Sequence } from "../sequence";
import { Viewer } from "../viewer";
import { t } from "@/lib/texto";

/** Página de cualquier proyecto que llegue del Publicador. Solo pinta lo que la ficha trae. */
export function Generic({ p, children }: { p: Project; children?: React.ReactNode }) {
  const head = (
    <>
      <p className="estado">{statusLine(p)}</p>
      <h1>{p.title}</h1>
      <p className="linea">{p.tagline}</p>
    </>
  );
  return (
    <>
      {p.sequence ? (
        <Sequence {...p.sequence}>{head}</Sequence>
      ) : p.hero ? (
        <header className="pantalla">
          <HeroVideo {...p.hero} />
          <div className="contenido">{head}</div>
        </header>
      ) : (
        <header className="contenido titulo-pagina">
          {head}
          <figure className="ancha">
            <Image src={p.cover.src} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} priority sizes="(max-width: 1280px) 100vw, 1280px" />
          </figure>
        </header>
      )}

      <section className="contenido bloque">
        <p className="texto">{p.summary}</p>
        {p.keyFigures && <Figures items={p.keyFigures} />}
      </section>

      {p.problem && (
        <Pair title={t("The problem")}>
          <p className="texto">{p.problem}</p>
        </Pair>
      )}

      <Pair title={t("Contribution")}>
        {p.contribution && <p className="texto">{p.contribution}</p>}
        <Data p={p} />
      </Pair>

      {p.how && (
        <Pair title={t("How it works")}>
          <dl className="ficha una">
            {p.how.map((s) => (
              <div key={s.title}>
                <dt>{s.title}</dt>
                <dd>{s.text}</dd>
              </div>
            ))}
          </dl>
        </Pair>
      )}

      {p.results && (
        <Pair title={t("Results")}>
          <p className="texto">{p.results.text}</p>
          {p.results.figures && <Figures items={p.results.figures} />}
        </Pair>
      )}

      {(p.gallery?.length || p.videos?.length) && (
        <section className="contenido bloque">
          <h2 className="cabeza">{t("Gallery")}</h2>
          {p.videos?.map((v) => <Film key={v.src} {...v} />)}
          <Viewer items={(p.gallery ?? []).map((g) => ({ type: "image", src: g.src, alt: g.alt }))}>
            <ul className="galeria">
              {p.gallery?.map((g, i) => (
                <li key={g.src} style={{ "--p": g.width / g.height, "--n": `${g.width * 2}px` } as React.CSSProperties} data-asoma="">
                  <a href={g.src} data-ver={i}>
                    <Image src={g.src} alt={g.alt} style={g.fondo ? { background: g.fondo } : undefined} width={g.width} height={g.height} sizes="(max-width: 800px) 100vw, 640px" />
                  </a>
                </li>
              ))}
            </ul>
          </Viewer>
        </section>
      )}

      {p.models?.map((m) => (
        <section key={m.src} className="contenido bloque">
          <Model {...m} />
        </section>
      ))}

      {children}
      {p.quote && <Quote q={p.quote} />}
      {p.press && <Press items={p.press} />}
    </>
  );
}
