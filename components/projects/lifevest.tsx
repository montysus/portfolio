import Image from "next/image";

import { Project } from "@/lib/content";

import { Figures, statusLine } from "../blocks";
import { Icon } from "../icons";
import { Loop } from "../loop";
import { Label, Player, Step } from "../player";
import { Data, Pair, Press, Quote } from "../record";
import { Shot, Shots, Tag } from "../shots";
import { Viewer } from "../viewer";
import { n, t } from "@/lib/texto";

const at = (id: string, name: string, alt: string, kind: Shot["kind"] = "Photo", width = 1600, height = 900): Shot => ({
  src: `/p/lifevest/${id}.webp`, name, alt, kind, width, height,
});
const SHOTS: Shot[] = [
  at("letting-go", "The release", "The drone in the air just after letting a rolled yellow life vest go, still on its line"),
  at("table", "Mounted and ready", "The drone standing on a table at the beach, with the release unit and the vest fitted"),
  at("pin", "The pin", "Close view of the release unit: the metal pin next to the engraved name Monty.bio"),
  at("strapped", "The vest, strapped", "The rolled vest held against the release unit by its strap"),
  at("mechanism", "The release unit", "Side view of the release unit between the legs of the drone"),
  at("unit", "The unit on its own", "Render of the release unit seen from one corner", "Render", 1600, 767),
  at("pad", "On the pad", "The drone on its landing pad on the sand"),
  at("beach", "Over the beach", "The drone hovering above the landing pad, with the sea behind", "Photo", 1920, 1080),
  at("sea", "Over the sea", "The drone hovering with the sea and the horizon behind"),
];
/** Datos oficiales de DJI: https://www.dji.com/support/product/matrice-300 */
const AIRCRAFT = [
  ["Size, unfolded, without propellers", "810 × 670 × 430 mm"],
  ["Diagonal wheelbase", "895 mm"],
  ["Weight with two TB60 batteries", "6.3 kg"],
  ["Maximum take-off weight", "9 kg"],
  ["Maximum flight time", "55 min"],
  ["Maximum speed", "23 m/s"],
  ["Maximum wind resistance", "12 m/s"],
  ["Protection", "IP45"],
];
const RELEASE: Step[] = [
  { at: 0, text: "The rolled vest hangs under the drone, held by an elastic strap." },
  { at: 3.4, text: "A buckle closes the strap. A pin keeps it locked." },
  { at: 5.9, text: "On command, the pin slides out." },
  { at: 6.95, text: "The buckle is released and the strap springs open." },
  { at: 8.6, text: "The vest falls." },
  { at: 10.1, text: "It inflates on contact with the water." },
];
// La camara no se mueve de 4,2 a 7,9: a la derecha queda cielo libre para los nombres, de uno en uno.
const LABELS: Label[] = [
  { from: 0.6, to: 2.5, text: "Release unit", part: [47.2, 53.4], at: [31, 53.4], left: true },
  { from: 0.6, to: 2.5, text: "Life vest", part: [56.6, 62], at: [69, 58] },
  { from: 4.2, to: 5, text: "Strap", part: [53.9, 63], at: [83, 47] },
  { from: 5, to: 5.9, text: "Buckle", part: [55.2, 35.9], at: [83, 31] },
  { from: 5.9, to: 7, text: "Pin", part: [60.8, 22], at: [83, 20.5] },
];
const MISSION = [0, 3.3, 7.2, 8.7];

export function LifeVest({ p }: { p: Project }) {
  const film = p.videos![0];
  return (
    <>
      <Viewer items={[{ type: "video", src: film.src, alt: t("Life vest film, with sound") }]}>
        <div className="estreno-ancho">
          <Loop src={film.src} small="/p/lifevest/film-s.mp4" poster={film.poster} width={film.width} height={film.height} alt={t("The drone hovering in a clear sky with a rolled yellow life vest under it")} first>
            <Tag is="Footage" />
            <a className="enlazado" href={film.src} data-ver={0}>
              <Icon name="sound" /> {t("Watch with sound")}
            </a>
          </Loop>
        </div>
      </Viewer>

      <header className="contenido titulo-pagina tras-video">
        <p className="estado">{statusLine(p)}</p>
        <h1>{p.title}</h1>
        <p>{p.tagline}</p>
      </header>

      <Pair title={t("The project")}>
        <p className="texto">{p.problem}</p>
        <p className="texto">{p.contribution}</p>
        <Data p={p} />
      </Pair>

      <section className="contenido bloque">
        <h2 className="cabeza">{t("The real system")}</h2>
        <Shots items={SHOTS} ratio="16 / 9" />
      </section>

      <section className="contenido bloque aeronave">
        <figure>
          <Image src="/p/lifevest/card.webp" alt={t("The DJI Matrice 300 RTK in flight, carrying the release unit and the vest")} width={1600} height={1333} sizes="(max-width: 800px) 100vw, 560px" />
          <figcaption>
            <Tag is="Photo" /> {t("The aircraft, with the release unit and the vest.")}
          </figcaption>
        </figure>
        <div>
          <h2>DJI Matrice 300 RTK</h2>
          <dl className="tabla">
            {AIRCRAFT.map(([k, v]) => (
              <div key={k}>
                <dt>{t(k)}</dt>
                <dd>{n(v)}</dd>
              </div>
            ))}
          </dl>
          <p className="nota">
            {t("Manufacturer’s figures for the aircraft. Source:")}{" "}
            <a href="https://www.dji.com/support/product/matrice-300" target="_blank" rel="noopener">
              {t("DJI")}
            </a>
            .
          </p>
        </div>
      </section>

      <section className="claro celeste cine">
        <div className="contenido">
          <Player
            src="/p/lifevest/release.mp4"
            small="/p/lifevest/release-s.mp4"
            poster="/p/lifevest/release.webp"
            posterSmall="/p/lifevest/release-s.webp"
            width={1600}
            height={900}
            duration={14}
            one
            alt={t("Animation: a pin slides out of a buckle, the elastic strap opens and the life vest falls to the sea and inflates")}
            steps={RELEASE.map((s) => ({ ...s, text: t(s.text) }))}
            labels={LABELS.map((l) => ({ ...l, text: t(l.text) }))}
          >
            <div className="dicho">
              <h2>{t("Release mechanism")}</h2>
              <Tag is="Animation" />
            </div>
          </Player>
        </div>
      </section>

      <section className="claro celeste cine seguida">
        <div className="contenido">
          <Player
            src="/p/lifevest/mission.mp4"
            small="/p/lifevest/mission-s.mp4"
            poster="/p/lifevest/mission.webp"
            posterSmall="/p/lifevest/mission-s.webp"
            width={1600}
            height={900}
            duration={14}
            one
            alt={t("Animation: the drone watches the sea, flies to a person, drops the vest and the person holds on to it")}
            steps={(p.how ?? []).map((s, i) => ({ at: MISSION[i], value: s.title, text: s.text }))}
          >
            <div className="dicho">
              <h2>{t("Rescue sequence")}</h2>
              <Tag is="Animation" />
            </div>
          </Player>
          <p className="nota">{t("The inside of the unit is simplified in both animations.")}</p>
        </div>
      </section>

      {p.results && (
        <Pair title={t("In service")}>
          <p className="texto">{p.results.text}</p>
          {p.keyFigures && <Figures items={p.keyFigures} />}
        </Pair>
      )}

      {p.quote && <Quote q={p.quote} />}
      {p.press && <Press items={p.press} />}
    </>
  );
}
