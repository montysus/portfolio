import { Project } from "@/lib/content";

import { Figures, statusLine } from "../blocks";
import { Clip } from "../clip";
import { Loop } from "../loop";
import { Model } from "../model";
import { Data, Pair } from "../record";
import { Shot, Shots, Tag } from "../shots";
import { AssemblyView, MissionView, SticksView } from "../twin";
import { t } from "@/lib/texto";

const at = (id: string, name: string, alt: string, kind: Shot["kind"], width: number, height: number): Shot => ({
  src: `/p/autonomous-uav/${id}.webp`, name, alt, kind, width, height,
});
const PHOTOS = [
  at("bench", "On the bench", "The finished drone on a workbench: onboard computer, printed cage, taped arms and green propellers", "Photo", 1600, 1200),
  at("bench-2", "Onboard electronics", "Close view of the electronics stack, with the radio controller behind", "Photo", 1600, 1200),
];
const DESIGN = [
  at("quarter", "The complete design", "Render of the drone from the front left", "Render", 1800, 1390),
  at("detail", "Electronics stack", "Render of the flight controller and the onboard computer", "Render", 1800, 1390),
  at("top", "From above", "Render of the drone seen from above", "Render", 1800, 1390),
];

export function Uav({ p, children }: { p: Project; children?: React.ReactNode }) {
  return (
    <>
      <div className="estreno-ancho">
        <Loop
          src="/p/autonomous-uav/flight.mp4"
          small="/p/autonomous-uav/flight-s.mp4"
          poster="/p/autonomous-uav/flight.webp"
          posterSmall="/p/autonomous-uav/flight-s.webp"
          width={1600}
          height={900}
          alt={t("The real drone flying over a dry field, with hills behind")}
          first
        >
          <Tag is="Footage" /> <span>{t("Test flight, 31 August 2025.")}</span>
        </Loop>
      </div>

      <header className="contenido titulo-pagina tras-video">
        <p className="estado">{statusLine(p)}</p>
        <h1>{p.title}</h1>
        <p>{p.tagline}</p>
        {p.keyFigures && <Figures items={p.keyFigures} />}
      </header>

      <Pair title={t("The project")}>
        <p className="texto">{p.problem}</p>
        <p className="texto">{p.contribution}</p>
        <Data p={p} />
      </Pair>

      <section className="contenido bloque">
        <h2 className="cabeza">{t("The real aircraft")}</h2>
        <div className="taller-real">
          <Clip src="/p/autonomous-uav/takeoff.mp4" poster="/p/autonomous-uav/takeoff.webp" width={760} height={950} alt={t("The real drone taking off, its shadow on the ground")} again={t("Replay")}>
            <Tag is="Footage" /> <span>{t("Take-off, 31 August 2025.")}</span>
          </Clip>
          <Shots items={PHOTOS} wide />
        </div>
      </section>

      <section className="contenido bloque">
        <h2 className="cabeza">{t("Design")}</h2>
        <Shots items={DESIGN} />
      </section>

      <section className="claro acero estudio">
        <div className="contenido">
          <AssemblyView>
            <h2>{t("From aircraft to digital twin")}</h2>
            <p className="linea">{t("The simulator uses the position and weight of every part.")}</p>
            <Tag is="Animation" />
          </AssemblyView>
        </div>
      </section>

      <section className="claro acero estudio seguida">
        <div className="contenido">
          <div className="cabeza dos">
            <div>
              <h2>{t("Planned and flown path")}</h2>
              <Tag is="Simulation" />
            </div>
            <p className="suave">{t("One mission recorded in the digital twin: the planned path against the path it flew.")}</p>
          </div>
          <MissionView />
          <p className="nota">{t("Motor thrust is calculated from the recorded motion and the weight of the drone. In the free and top views the drone is not shown to scale.")}</p>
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
        </section>
      )}

      <section className="claro acero explora">
        <div className="contenido">
          <h2>{t("Explore")}</h2>
          <details>
            <summary>
              <strong>{t("Motor response")}</strong>
              <span>{t("Move the sticks to see the thrust of each motor.")}</span>
            </summary>
            <p className="suave">{t("Calculated with the weight and inertia of this drone.")}</p>
            <SticksView />
          </details>
          {p.models?.map((m) => (
            <details key={m.src}>
              <summary>
                <strong>{t("Frame in 3D")}</strong>
                <span>{t("Turn the CAD model of the frame.")}</span>
              </summary>
              <Model {...m} />
            </details>
          ))}
        </div>
      </section>

      <section className="contenido bloque">
        <h2 className="cabeza">{t("Results")}</h2>
        <div className="careo">
          <div>
            <h3>{t("The real aircraft")}</h3>
            <ul>
              <li>{t("Built, weighed and flown: 0.97 kg.")}</li>
              <li>{t("Filmed in flight on 30 and 31 August 2025.")}</li>
              <li>{t("The path of 31 August was reconstructed from the video, up to 5.6 m high and 29 m away.")}</li>
            </ul>
          </div>
          <div>
            <h3>{t("The digital twin, in simulation")}</h3>
            <ul>
              <li>{t("Same mass, inertia and motor layout as the real one.")}</li>
              <li>{t("Reproduced the real flight, with an average distance of 43 cm.")}</li>
              <li>{t("Completed the four-part mission above. There is no record of that mission on the real aircraft.")}</li>
            </ul>
          </div>
        </div>
      </section>
      {children}
    </>
  );
}
