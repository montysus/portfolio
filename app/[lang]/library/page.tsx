import Image from "next/image";
import { Link } from "@/components/idioma";

import { RealFlight } from "@/components/flight";
import { Icon } from "@/components/icons";
import { Model } from "@/components/model";
import { Tag } from "@/components/shots";
import { Viewer } from "@/components/viewer";
import { library } from "@/lib/content";
import { idioma, meta, t } from "@/lib/texto";

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params) {
  await idioma(params);
  return meta("Library", "Source code, flight data, 3D models and video from the projects of Antonio Montero.", "/library");
}

const KINDS = [
  { id: "model", label: "3D", icon: "cube" },
  { id: "code", label: "Code", icon: "code" },
  { id: "data", label: "Flight data", icon: "data" },
  { id: "video", label: "Video", icon: "play" },
  { id: "image", label: "Images", icon: "full" },
] as const;

const REPO = "https://github.com/MontyC0de/AUTONOMUS_DRONE_PX4_SELF_DESIGN";
/** Por dónde empezar, según el README del repositorio. */
const START: Record<string, { title: string; text: string; url: string; link: string }[]> = {
  "autonomous-uav": [
    { title: "Set up the simulator", text: "The README explains how to install PX4, Gazebo and the Python packages.", url: `${REPO}#installation`, link: "Installation" },
    { title: "Fly the mission", text: "The four-part mission flies in the simulator. With --plan it only shows the plan.", url: `${REPO}/blob/main/mavsdk_commands/mision_avanzada.py`, link: "mision_avanzada.py" },
    { title: "Check the result", text: "Plot the flight log and compare it with the reference mission.", url: `${REPO}/blob/main/mavsdk_commands/graficas_vuelo.py`, link: "graficas_vuelo.py" },
  ],
};
const LICENCE = {
  reserved: "All rights reserved. Reuse requires permission.",
  none: "The repository has no licence file. Its contents are available on GitHub. Reuse requires permission.",
};

export default async function Library({ params }: Params) {
  await idioma(params);
  const all = library();
  const kinds = KINDS.filter((k) => all.some((x) => x.items.some((i) => i.type === k.id)));
  return (
    <>
      <header className="contenido titulo-pagina">
        <h1>{t("Library")}</h1>
        <p>{t("Source code, flight data, 3D models and video from the projects, available for reference.")}</p>
      </header>
      <div className="contenido bloque biblioteca">
        <fieldset className="filtros">
          <legend className="oculto">{t("Show")}</legend>
          {[{ id: "all", label: "All" }, ...kinds].map((f) => (
            <label key={f.id}>
              <input type="radio" name="kind" value={f.id} defaultChecked={f.id === "all"} />
              <span>{t(f.label)}</span>
            </label>
          ))}
        </fieldset>

        {all.map(({ project: p, items }) => {
          const shown = items.filter((x) => x.type === "video" || x.type === "image");
          return (
            <section key={p.slug} className="estante">
              <header>
                <Image src={p.cover.src} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} sizes="(max-width: 800px) 50vw, 560px" />
                <div>
                  <h2>{p.title}</h2>
                  <p>{p.tagline}</p>
                  <Link className="enlazado" href={`/work/${p.slug}`}>
                    {t("View project")} <Icon name="arrow" />
                  </Link>
                </div>
              </header>

              <div>
                {START[p.slug] && (
                  <div className="empieza">
                    <h3>{t("Getting started")}</h3>
                    <ol>
                      {START[p.slug].map((s) => (
                        <li key={s.title}>
                          <strong>{t(s.title)}</strong>
                          <p>{t(s.text)}</p>
                          <a className="enlazado" href={s.url} target="_blank" rel="noopener">
                            {t(s.link)} <Icon name="out" />
                          </a>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                <Viewer items={shown.map((x) => ({ type: x.type as "video" | "image", src: x.url, alt: x.title }))}>
                  {kinds
                    .filter((k) => items.some((x) => x.type === k.id))
                    .map((k) => (
                      <div key={k.id} data-tipo={k.id} className="tipo">
                        <h3>
                          <Icon name={k.icon} /> {t(k.label)}
                        </h3>
                        {k.id === "data" && p.slug === "autonomous-uav" && <RealFlight />}
                        <ul className="archivos">
                          {items
                            .filter((x) => x.type === k.id)
                            .map((x) => {
                              const words = (
                                <>
                                  <strong>{x.title}</strong>
                                  {x.note && <p>{x.note}</p>}
                                </>
                              );
                              const facts = (
                                <span className="hecho">
                                  {t(x.format)}, {x.size}
                                </span>
                              );
                              if (x.model)
                                return (
                                  <li key={x.key}>
                                    <Model {...x.model} poster={x.model.thumb ?? x.model.poster} />
                                    <div>
                                      <div>{words}</div>
                                      {facts}
                                    </div>
                                  </li>
                                );
                              const at = shown.indexOf(x);
                              return (
                                <li key={x.key}>
                                  <a href={x.url} {...(at < 0 ? { target: "_blank", rel: "noopener" } : { "data-ver": at })}>
                                    <div>
                                      {words}
                                      {x.tag && <Tag is={x.tag} />}
                                    </div>
                                    <span className="hecho">
                                      {t(x.format)}, {x.size}
                                      <small>{t(x.github ? "Opens on GitHub" : "Plays here")}</small>
                                    </span>
                                    <Icon name={at < 0 ? "out" : "play"} />
                                  </a>
                                </li>
                              );
                            })}
                        </ul>
                      </div>
                    ))}
                </Viewer>
                <p className="nota">
                  <strong>{t("Licence.")}</strong> {t(/^not specified$/i.test(p.license) ? LICENCE.none : LICENCE.reserved)}
                </p>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
