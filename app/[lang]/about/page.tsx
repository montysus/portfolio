import Image from "next/image";

import { Contacts } from "@/components/blocks";
import { ToolSheets } from "@/components/tools";
import { sitio } from "@/config/montyforge";
import { idioma, meta, t } from "@/lib/texto";

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params) {
  await idioma(params);
  return meta("About", "Antonio Montero, Spanish robotics engineer and professional drone operator based in Stavanger, Norway, and the tools he works with.", "/about");
}

const DOES = [
  { title: "Design", text: "Complete drones, mechanisms, frames and actuation. CAD, FEA and design for manufacture." },
  { title: "Control", text: "PID tuning, state estimation and sensor fusion on ROS and PX4." },
  { title: "Autonomy", text: "LiDAR and camera fusion, A* and RRT planning, obstacle avoidance, inference on board. AI for acro flight, in development." },
  { title: "Simulation", text: "Digital twins and mission testing before flight, in Gazebo." },
];

export default async function About({ params }: Params) {
  await idioma(params);
  const { certifications, languages, availability, cv } = sitio.about;
  const facts = [
    { title: "Pilot certificates", text: certifications.join(", ") },
    { title: "Languages", text: languages.join(", ") },
    { title: "Availability", text: availability },
  ].filter((f) => f.text);
  return (
    <>
      <header className="claro blanco">
       <div className="contenido retrato">
        <div>
          <h1>Antonio Montero</h1>
          <p className="texto">
            {t("Spanish robotics engineer and professional drone operator, now based in Norway. I studied Electronic, Robotics and Mechatronics Engineering at the University of Málaga.")}
          </p>
          <p className="texto suave">
            {t("My practical experience comes from personal projects, prototypes and field testing. Open to engineering projects and teams, from a single part to a complete system.")}
          </p>
          {cv && (
            <a className="boton" href={cv}>
              {t("Download CV")}
            </a>
          )}
        </div>
        <Image src="/brand/antonio.webp" alt="Antonio Montero" width={716} height={894} priority unoptimized />
       </div>
      </header>

      <section className="contenido bloque">
        <h2 className="oculto">{t("Areas of work")}</h2>
        <dl className="ficha una">
          {[...DOES, ...facts].map((d) => (
            <div key={d.title}>
              <dt>{t(d.title)}</dt>
              <dd>{t(d.text)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="tools" className="claro blanco bloque">
       <div className="contenido">
        <div className="cabeza dos">
          <h2>{t("Tools and software")}</h2>
          <p className="suave">{t("Description, application and a short interactive demo of each tool. Some demos use data from the autonomous UAV.")}</p>
        </div>
        <ToolSheets />
       </div>
      </section>

      <section className="contenido bloque">
        <Contacts />
      </section>
    </>
  );
}
