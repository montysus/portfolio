import Image from "next/image";

import { Viewer } from "./viewer";
import { t } from "@/lib/texto";

export type Kind = "Footage" | "Photo" | "Render" | "Simulation" | "Animation";

/** Qué es cada imagen: grabada, fotografiada, dibujada o simulada. Va siempre debajo, nunca encima. */
export const Tag = ({ is }: { is: Kind }) => <span className="sello">{t(is)}</span>;

export type Shot = {
  src: string;
  alt: string;
  name: string;
  kind: Kind;
  width: number;
  height: number;
};

/** Galería de fotos y renders, todos con el mismo encuadre; al pulsar se ven enteros. */
export function Shots({ items, ratio = "4 / 3", wide }: { items: Shot[]; ratio?: string; wide?: boolean }) {
  return (
    <Viewer items={items.map((s) => ({ type: "image", src: s.src, alt: t(s.alt) }))}>
      <ul className="vistas" style={{ "--razon": ratio } as React.CSSProperties}>
        {items.map((s, i) => (
          <li key={s.src}>
            <a href={s.src} data-ver={i}>
              <div>
                <Image src={s.src} alt={t(s.alt)} width={s.width} height={s.height} sizes={wide || (i === items.length - 1 && i % 2 === 0) ? "(max-width: 900px) 100vw, 820px" : "(max-width: 700px) 50vw, 480px"} />
              </div>
              <span>
                <Tag is={s.kind} /> {t(s.name)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Viewer>
  );
}
