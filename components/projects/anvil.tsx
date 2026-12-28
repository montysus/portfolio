import Image from "next/image";

import { Project } from "@/lib/content";

import { statusLine } from "../blocks";
import { Grip } from "../grip";
import { Loop } from "../loop";
import { Data, Pair } from "../record";
import { Shot, Shots, Tag } from "../shots";
import { t } from "@/lib/texto";

const view = (id: string, name: string, alt: string): Shot => ({
  src: `/p/anvil/${id}.webp`, name, alt, kind: "Render", width: 1800, height: 1350,
});
const VIEWS: Shot[] = [
  { ...view("carry-full", "Under a drone, with a load", "The claw mounted under a drone, gripping a plain metal cylinder"), width: 983, height: 926 },
  view("open", "Open", "The claw open, its two ribbed pads apart"),
  view("closed", "Closed", "The claw closed, its two ribbed pads together"),
  view("holding", "Holding a load", "The claw gripping a plain cylinder between its pads"),
  view("letting-go", "Release position", "The claw with both arms swung wide after a release"),
  view("rail", "Several units on one rail", "Three claws on the same pair of rails, the middle one holding a cylinder"),
  view("actuator", "Linear actuator", "Close view of the linear actuator that moves the arms"),
  view("head", "Quick-change head", "One pad separated from its arm, with the pin that holds it"),
  view("exploded", "Exploded view", "Exploded view: body, rail, actuator, arms, pins and pads"),
];

export function Anvil({ p }: { p: Project }) {
  return (
    <>
      <figure className="estreno-ancho fija">
        <picture>
          <source media="(max-width: 800px)" srcSet="/p/anvil/field-s.webp" />
          <img src="/p/anvil/field.webp" alt={t("Anvil III mounted under a drone, low over a green field")} width={2200} height={1054} fetchPriority="high" decoding="async" />
        </picture>
        <figcaption>
          <Tag is="Render" /> {t("Anvil III under a drone.")}
        </figcaption>
      </figure>

      <header className="contenido titulo-pagina tras-video">
        <p className="estado">{statusLine(p)}</p>
        <h1>{p.title}</h1>
        <p>{p.tagline}</p>
        <p className="origen">{p.contribution}</p>
      </header>

      <Pair title={t("The project")}>
        <p className="texto">{p.summary}</p>
        <Data p={p} />
      </Pair>

      <section className="contenido bloque">
        <h2 className="cabeza">{t("From early version to final design")}</h2>
        <div className="evolucion">
          <Loop src="/p/anvil/first.mp4" poster="/p/anvil/first.webp" width={1200} height={892} alt={t("An early version of the claw closing its two arms in CAD")}>
            <Tag is="Animation" /> <span>{t("Early version in CAD, March 2026.")}</span>
          </Loop>
          <figure>
            <Image src="/p/anvil/jaws-closed.webp" alt={t("The final design with its arms closed, showing the actuators and the control buttons")} width={1136} height={957} sizes="(max-width: 800px) 100vw, 640px" />
            <figcaption>
              <Tag is="Render" /> <span>{t("Final design.")}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="claro estudio">
        <div className="contenido">
          <h2 className="cabeza">{t("Design views")}</h2>
          <Shots items={VIEWS} />
        </div>
      </section>

      <section className="claro estudio seguida">
        <div className="contenido">
          <Grip>
            <h2>{t("Grip, lift, release")}</h2>
            <Tag is="Animation" />
          </Grip>
        </div>
      </section>

      {p.how && (
        <section className="contenido bloque">
          <h2 className="cabeza">{t("How it works")}</h2>
          <dl className="ficha">
            {p.how.map((s) => (
              <div key={s.title}>
                <dt>{s.title}</dt>
                <dd>{s.text}</dd>
              </div>
            ))}
          </dl>
          <p className="nota">{t("Renders and animations show the design, not the built prototype. The loads are generic.")}</p>
        </section>
      )}
    </>
  );
}
