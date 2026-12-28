import { Project, month } from "@/lib/content";

import { Icon } from "./icons";
import { CODE } from "@/lib/idioma";
import { lang, t } from "@/lib/texto";

const quoted = (s: string) => (lang() === "en" ? `“${s}”` : `«${s}»`);

export function Pair({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="contenido bloque pareja">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export function Data({ p }: { p: Project }) {
  return (
    <dl className="datos">
      <div>
        <dt>{t("Role")}</dt>
        <dd>{p.role}</dd>
      </div>
      {p.collaborators.length > 0 && (
        <div>
          <dt>{t("With")}</dt>
          <dd>{p.collaborators.join(", ")}</dd>
        </div>
      )}
      {!/^not specified$/i.test(p.license) && (
        <div>
          <dt>{t("License")}</dt>
          <dd>{t(p.license)}</dd>
        </div>
      )}
    </dl>
  );
}

export function Quote({ q }: { q: NonNullable<Project["quote"]> }) {
  return (
    <figure className="contenido bloque">
      <blockquote className="cita" lang={q.translation ? CODE[lang()] : q.lang} cite={q.url}>
        {quoted(q.translation ?? q.text)}
      </blockquote>
      <figcaption>
        <a className="enlazado" href={q.url} target="_blank" rel="noopener">
          {q.author} <Icon name="out" />
        </a>
        {q.translation && <p lang={q.lang}>{q.text}</p>}
      </figcaption>
    </figure>
  );
}

export function Press({ items }: { items: NonNullable<Project["press"]> }) {
  return (
    <section className="contenido bloque">
      <h2 className="cabeza">{t("Press")}</h2>
      <ul className="filas">
        {items.map((n) => (
          <li key={n.url}>
            <a href={n.url} target="_blank" rel="noopener">
              <span className="quien">
                {n.outlet}
                <small>{month(n.date)}</small>
              </span>
              <strong>
                {n.translation ?? <span lang={n.lang}>{n.title}</span>}
                {n.translation && <small lang={n.lang}>{n.title}</small>}
              </strong>
              <Icon name="out" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
