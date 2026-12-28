import { Brief } from "@/components/brief";
import { Carousel, Slide } from "@/components/carousel";
import { Copy } from "@/components/copy";
import { Icon } from "@/components/icons";
import { LocalTime } from "@/components/local-time";
import { sitio } from "@/config/montyforge";
import { idioma, meta, t } from "@/lib/texto";

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params) {
  await idioma(params);
  return meta("Contact", "Contact Antonio Montero about custom drones, mechanisms, control, artificial intelligence, simulation and other engineering projects.", "/contact");
}

const PROFILES = [
  { name: "LinkedIn", url: sitio.linkedin, who: "montysub" },
  { name: "Instagram", url: sitio.instagram, who: "montyforge" },
  { name: "GitHub", url: "https://github.com/MontyC0de", who: "MontyC0de" },
];

const AIR = "#bfc5ca"; // fondo de las escenas del gemelo digital
const RENDERS: Slide[] = [
  { src: "/p/autonomous-uav/quarter.webp", name: "Autonomous drone", alt: "Render of the drone from the front left", tag: "Render" },
  { src: "/p/anvil/holding.webp", name: "Anvil III", alt: "The claw gripping a plain cylinder between its pads", tag: "Render" },
  { src: "/p/autonomous-uav/sticks.webp", name: "Flight control", alt: "Drone in 3D with an arrow over each motor", tag: "Simulation", tone: AIR },
  { src: "/p/autonomous-uav/detail.webp", name: "Electronics stack", alt: "Render of the flight controller and the onboard computer", tag: "Render" },
  { src: "/p/anvil/exploded.webp", name: "Exploded view", alt: "Exploded view: body, rail, actuator, arms, pins and pads", tag: "Render" },
  { src: "/p/autonomous-uav/mission.webp", name: "Digital twin", alt: "The digital twin over the planned square, with the path it flew next to the plan", tag: "Simulation", tone: AIR },
  { src: "/p/autonomous-uav/top.webp", name: "Airframe", alt: "Render of the drone seen from above", tag: "Render" },
  { src: "/p/anvil/rail.webp", name: "Modular rail", alt: "Three claws on the same pair of rails, the middle one holding a cylinder", tag: "Render" },
  { src: "/p/anvil/actuator.webp", name: "Linear actuator", alt: "Close view of the linear actuator that moves the arms", tag: "Render" },
];

export default async function Contact({ params }: Params) {
  await idioma(params);
  return (
    <>
      <section className="claro estudio contacto">
        <div className="contenido saludo">
          <div>
            <h1>{t("Let’s talk about your project.")}</h1>
            <p className="linea">{t("From a single part to a complete system: design, control, artificial intelligence and testing.")}</p>
          </div>
          <div>
            <a className="correo" href={`mailto:${sitio.email}`}>
              {sitio.email}
            </a>
            <Copy text={sitio.email} />
          </div>
        </div>
        <div className="contenido">
          <Carousel label={t("Project renders")} items={RENDERS.map((x) => ({ ...x, alt: t(x.alt), name: t(x.name), tag: t(x.tag) }))} />
        </div>
      </section>

      <section className="contenido bloque">
        <div className="cabeza dos">
          <h2>{t("Prepare your message")}</h2>
          <p className="suave">{t("Select the topic and the project stage to generate a draft. Nothing is sent from this page: the draft opens in your email application.")}</p>
        </div>
        <Brief to={sitio.email} />
      </section>

      <section className="claro blanco">
        <div className="contenido senas">
          <div>
            <h2>{t(sitio.location)}</h2>
            <LocalTime />
            <p className="suave">{t("Local time")}</p>
          </div>
          <ul className="filas">
            {PROFILES.map((x) => (
              <li key={x.name}>
                <a href={x.url} target="_blank" rel="noopener">
                  <span className="quien">{x.name}</span>
                  <strong>{x.who}</strong>
                  <Icon name="out" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
