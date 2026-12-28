"use client";

import Image from "next/image";
import { useState } from "react";

import { Copy } from "./copy";
import { Icon } from "./icons";
import { useT } from "./idioma";

const TOPICS = [
  { id: "drone", name: "Custom drones", text: "The complete aircraft, from design to flight.", img: "/p/autonomous-uav/quarter.webp", alt: "Render of the drone from the front left" },
  { id: "mechanism", name: "Mechanisms", text: "Claws, release systems and actuators.", img: "/p/anvil/closed.webp", alt: "The Anvil III claw, closed" },
  { id: "autonomy", name: "Autonomy and AI", text: "Control, perception and artificial intelligence.", img: "/p/autonomous-uav/sticks.webp", alt: "Drone in 3D with an arrow over each motor" },
  { id: "twin", name: "Simulation and digital twins", text: "Mission testing before flight.", img: "/p/autonomous-uav/mission.webp", alt: "The digital twin over the planned square, with the path it flew next to the plan" },
  { id: "design", name: "Mechanical design and prototypes", text: "CAD, analysis and 3D-printed parts.", img: "/p/anvil/exploded.webp", alt: "Exploded view: body, rail, actuator, arms, pins and pads" },
  { id: "custom", name: "Custom engineering", text: "Any other system or idea.", img: "/p/autonomous-uav/detail.webp", alt: "Render of the flight controller and the onboard computer" },
];
const STAGES = [
  { id: "idea", name: "Concept", line: "It is at the concept stage." },
  { id: "design", name: "Design", line: "It is at the design stage." },
  { id: "prototype", name: "Prototype", line: "It is at the prototype stage." },
  { id: "flying", name: "Operational", line: "The system is operational and we want to develop it further." },
];

/** En mitad de la frase, solo baja la primera letra: «IA» sigue siendo «IA». */
const small = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Dos elecciones y el correo queda escrito. No se envía nada desde aquí: se abre en el correo de cada uno. */
export function Brief({ to }: { to: string }) {
  const { t } = useT();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [stage, setStage] = useState(STAGES[0]);
  const subject = `${t(topic.name)}: ${small(t(stage.name))}`;
  const body = [
    t("Hi Antonio,"),
    `${t("I am contacting you about a project on {0}.", small(t(topic.name)))} ${t(stage.line)}`,
    [t("Objective:"), t("Requirements:"), t("Timeline:")].join("\n"),
  ].join("\n\n");

  return (
    <div className="encargo">
      <div>
        <fieldset>
          <legend>{t("Topic")}</legend>
          <div className="asuntos">
            {TOPICS.map((x) => (
              <label key={x.id}>
                <input type="radio" name="topic" value={x.id} checked={x.id === topic.id} onChange={() => setTopic(x)} />
                <span className="tarjeta">
                  <span className="estampilla" data-de={x.id}>
                    <Image src={x.img} alt={t(x.alt)} width={900} height={675} sizes="480px" />
                  </span>
                  <strong>{t(x.name)}</strong>
                  <small>{t(x.text)}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t("Project stage")}</legend>
          <div className="filtros">
            {STAGES.map((x) => (
              <label key={x.id}>
                <input type="radio" name="stage" value={x.id} checked={x.id === stage.id} onChange={() => setStage(x)} />
                <span>{t(x.name)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="carta">
        <dl>
          <div>
            <dt>{t("To")}</dt>
            <dd>{to}</dd>
          </div>
          <div>
            <dt>{t("Subject")}</dt>
            <dd>{subject}</dd>
          </div>
        </dl>
        <p>{body}</p>
        <div className="acciones">
          <a className="boton principal" href={`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}>
            {t("Open in email")} <Icon name="arrow" />
          </a>
          <Copy text={`${subject}\n\n${body}`} label="Copy the text" />
        </div>
      </div>
    </div>
  );
}
