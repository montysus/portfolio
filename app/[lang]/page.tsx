import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/components/idioma";

import { Contacts, Figures, JsonLd, statusLine } from "@/components/blocks";
import { Grip } from "@/components/grip";
import { HeroName } from "@/components/hero-name";
import { Icon } from "@/components/icons";
import { Loop } from "@/components/loop";
import { Player } from "@/components/player";
import { Tag } from "@/components/shots";
import { ToolGrid } from "@/components/tools";
import { MissionView } from "@/components/twin";
import { sitio } from "@/config/montyforge";
import { Project, projects, sections } from "@/lib/content";
import { idioma, t } from "@/lib/texto";

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await idioma(params);
  return { title: { absolute: t("Montyforge | Antonio Montero, robotics engineer and drone operator") } };
}

const See = ({ p }: { p: Project }) => (
  <Link className="boton principal" href={`/work/${p.slug}`}>
    {t("View project")}<span className="oculto">: {p.title}</span>
  </Link>
);

const Head = ({ p }: { p: Project }) => (
  <div className="cabeza dos">
    <div>
      <p className="estado">{statusLine(p)}</p>
      <h2>{p.title}</h2>
    </div>
    <div>
      <p className="linea">{p.tagline}</p>
      <div className="acciones">
        <See p={p} />
      </div>
    </div>
  </div>
);

/* Cada proyecto propio tiene su composición; los que lleguen del Publicador usan la general. */
const CHAPTERS: Record<string, (props: { p: Project }) => React.ReactNode> = {
  lifevest: ({ p }) => (
    <>
      <section className="claro cielo">
        <Player
          src="/p/lifevest/fall.mp4"
          small="/p/lifevest/fall-s.mp4"
          poster="/p/lifevest/fall.webp"
          posterSmall="/p/lifevest/fall-s.webp"
          width={1296}
          height={1140}
          duration={4.2}
          alt={t("The drone in the air lets go of a rolled yellow life vest; a second one stays on board")}
          name={t("Replay")}
        >
          <div className="dicho">
            <p className="estado">{statusLine(p)}</p>
            <h2>{p.title}</h2>
            <p className="linea">{p.tagline}</p>
            <div className="acciones">
              <See p={p} />
              <span className="suave">
                <Tag is="Footage" /> {t("Slow motion.")}
              </span>
            </div>
          </div>
        </Player>
      </section>
      {p.keyFigures && (
        <div className="contenido tras-cielo">
          <Figures items={p.keyFigures} />
        </div>
      )}
    </>
  ),
  anvil: ({ p }) => (
    <>
      <section className="claro estudio">
        <div className="contenido">
          <Head p={p} />
          <figure className="estampa">
            <picture>
              <source media="(max-width: 800px)" srcSet="/p/anvil/field-s.webp" />
              <img src="/p/anvil/field.webp" alt={t("Anvil III mounted under a drone, low over a green field")} width={2200} height={1054} loading="lazy" decoding="async" />
            </picture>
            <figcaption>
              <Tag is="Render" />
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="claro estudio seguida">
        <div className="contenido">
          <Grip>
            <h3>{t("Grip, lift, release")}</h3>
            <Tag is="Animation" />
          </Grip>
        </div>
      </section>
    </>
  ),
  "autonomous-uav": ({ p }) => (
    <section className="claro acero estudio">
      <div className="contenido">
        <Head p={p} />
        <div className="junto">
          <Loop
            src="/p/autonomous-uav/flight.mp4"
            small="/p/autonomous-uav/flight-s.mp4"
            poster="/p/autonomous-uav/flight.webp"
            posterSmall="/p/autonomous-uav/flight-s.webp"
            width={1600}
            height={900}
            alt={t("The real drone flying over a dry field, with hills behind")}
          >
            <Tag is="Footage" />
          </Loop>
          <figure>
            <Image src="/p/autonomous-uav/quarter.webp" alt={t("Render of the drone from the front left")} width={1800} height={1390} sizes="(max-width: 800px) 100vw, 560px" />
            <figcaption>
              <Tag is="Render" />
            </figcaption>
          </figure>
        </div>
        <MissionView bare />
        <p className="nota">
          <Tag is="Simulation" /> {t("One mission in the digital twin: planned and flown path. The drone is not shown to scale.")}
        </p>
      </div>
    </section>
  ),
};

function Chapter({ p }: { p: Project }) {
  return (
    <section className="cap comun contenido">
      <figure data-asoma="">
        <Image src={p.cover.src} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} sizes="(max-width: 800px) 100vw, 720px" />
      </figure>
      <div>
        <p className="estado">{statusLine(p)}</p>
        <h2>{p.title}</h2>
        <p className="linea">{p.tagline}</p>
        {p.keyFigures && <Figures items={p.keyFigures} />}
        <div className="acciones">
          <See p={p} />
        </div>
      </div>
    </section>
  );
}

export default async function Home({ params }: Params) {
  await idioma(params);
  const featured = projects().filter((p) => p.featured).slice(0, 4);
  const { showLab } = sections();
  return (
    <>
      <HeroName>
        <h1>{t("Drone and systems engineering, from design to flight.")}</h1>
        <p className="linea">{t("Custom drones, mechanisms, control, artificial intelligence and simulation. By {0}, robotics engineer and professional drone operator.", sitio.author)}</p>
        <Link className="boton principal" href="/work">
          {t("See the work")} <Icon name="arrow" />
        </Link>
      </HeroName>

      {featured.map((p) => {
        const Own = CHAPTERS[p.slug] ?? Chapter;
        return <Own key={p.slug} p={p} />;
      })}

      {showLab && (
        <p className="contenido">
          <Link className="enlazado" href="/lab">
            {t("Everything in the Lab")} <Icon name="arrow" />
          </Link>
        </p>
      )}

      <section className="claro blanco bloque">
       <div className="contenido">
        <h2 className="cabeza">{t("Tools and software")}</h2>
        <ToolGrid />
       </div>
      </section>

      <section className="contenido bloque dos">
        <p className="frase">{t("From CAD to field testing.")}</p>
        <div>
          <p className="suave">{t("Spanish robotics engineer and professional drone operator, now based in Norway.")}</p>
          <Link className="enlazado" href="/about">
            {t("About me")} <Icon name="arrow" />
          </Link>
        </div>
      </section>

      <section className="contenido bloque">
        <Contacts />
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: sitio.author,
          url: sitio.url,
          jobTitle: t("Robotics engineer and professional drone operator"),
          email: `mailto:${sitio.email}`,
          sameAs: [sitio.linkedin, sitio.instagram, "https://github.com/MontyC0de"],
        }}
      />
    </>
  );
}
