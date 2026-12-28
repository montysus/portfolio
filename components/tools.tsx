import { Link } from "./idioma";

import { project } from "@/lib/content";
import { GROUPS, Tool } from "@/lib/tools";

import { Demo, OpenByHash } from "./demo";
import { Icon } from "./icons";
import { t } from "@/lib/texto";

const Logo = ({ t }: { t: Tool }) =>
  t.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="logo" data-oscuro={t.logo.dark || undefined} src={t.logo.src} alt="" width={t.logo.width} height={t.logo.height} loading="lazy" decoding="async" />
  ) : null;

/** Cuadrícula de la portada: nombre, logo y para qué se usa. Lleva a su ficha. */
export function ToolGrid() {
  return (
    <div className="utiles">
      {GROUPS.map((g) => (
        <section key={g.title}>
          <h3>{t(g.title)}</h3>
          <ul>
            {g.tools.map((x) => (
              <li key={x.id}>
                <Link href={`/about#${x.id}`}>
                  <span>
                    <strong>{x.name}</strong>
                    <small>{t(x.use)}</small>
                  </span>
                  <Logo t={x} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Fichas de About: qué es, dónde se usó y su demo, que solo arranca si se pide. */
export function ToolSheets() {
  return (
    <div className="utiles fichas">
      <OpenByHash />
      {GROUPS.map((g) => (
        <section key={g.title}>
          <h3>{t(g.title)}</h3>
          <div>
            {g.tools.map((x) => {
              const p = x.where?.slug ? project(x.where.slug) : undefined;
              return (
                <details key={x.id} id={x.id} name="tool">
                  <summary>
                    <span>
                      <strong>{x.name}</strong>
                      <small>{t(x.use)}</small>
                    </span>
                    <Logo t={x} />
                  </summary>
                  <dl>
                    <div>
                      <dt>{t("Description")}</dt>
                      <dd>{t(x.what)}</dd>
                    </div>
                    <div>
                      <dt>{t("Application")}</dt>
                      <dd>
                        {t(x.where?.text ?? "Not part of a project published here.")}
                        {p && (
                          <Link className="enlazado" href={`/work/${p.slug}`}>
                            {t("View project")} <Icon name="arrow" />
                          </Link>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>{t("Official site")}</dt>
                      <dd>
                        <a className="enlazado" href={x.site} target="_blank" rel="noopener">
                          {new URL(x.site).hostname.replace(/^(www|new)\./, "")} <Icon name="out" />
                        </a>
                      </dd>
                    </div>
                  </dl>
                  {x.does && <Demo id={x.id} />}
                </details>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
