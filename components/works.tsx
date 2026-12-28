import Image from "next/image";
import { Link } from "./idioma";

import { Image as Picture, Project } from "@/lib/content";

import { statusLine } from "./blocks";
import { Kind, Tag } from "./shots";

const KIND: Record<NonNullable<Picture["kind"]>, Kind> = { photo: "Photo", render: "Render", simulation: "Simulation" };

/** El marco es 6:5: una foto más ancha se recorta y necesita más píxeles de los que ocupa. */
const cover = (i: Picture) => {
  const k = Math.max(1, i.width / i.height / 1.2);
  return `(max-width: 800px) ${Math.ceil(100 * k)}vw, ${Math.ceil(640 * k)}px`;
};

const Frame = ({ i, first }: { i: Picture; first: boolean }) => (
  <figure>
    <div className="foto">
      <Image src={i.src} alt={i.alt} width={i.width} height={i.height} sizes={cover(i)} priority={first} />
    </div>
    {i.kind && (
      <figcaption>
        <Tag is={KIND[i.kind]} />
      </figcaption>
    )}
  </figure>
);

/** Lista de proyectos, de dos en dos y con el mismo encuadre. Con dos portadas, el proyecto ocupa la fila. */
export function Works({ items, level = "h2" }: { items: Project[]; level?: "h2" | "h3" }) {
  const Title = level;
  return (
    <ul className="obras">
      {items.map((p, n) => (
        <li key={p.slug} data-doble={p.cover2 ? "" : undefined}>
          <Link href={`/work/${p.slug}`}>
            <div className="fotos">
              <Frame i={p.cover} first={n === 0 && level === "h2"} />
              {p.cover2 && <Frame i={p.cover2} first={false} />}
            </div>
            <div className="pie-obra">
              <Title>{p.title}</Title>
              <div>
                <p>{p.tagline}</p>
                <p className="estado">{statusLine(p)}</p>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
