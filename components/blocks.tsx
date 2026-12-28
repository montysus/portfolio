import { Link } from "./idioma";

import { sitio } from "@/config/montyforge";
import { Figure, period, Project, STATUS } from "@/lib/content";

import { Copy } from "./copy";
import { Icon } from "./icons";
import { t } from "@/lib/texto";

/** Cifras, con su fuente en pequeño. */
export function Figures({ items }: { items: Figure[] }) {
  return (
    <ul className="cifras">
      {items.map((f) => (
        <li key={f.label}>
          <strong>{f.value}</strong>
          <span>{f.label}</span>
          {f.source.url && (
            <a href={f.source.url} target="_blank" rel="noopener">
              {t("Source: {0}", f.source.label)}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

export const statusLine = (p: Project) => `${t(STATUS[p.status])}, ${period(p)}`;

export function Contacts({ title = "h2", children }: { title?: "h1" | "h2"; children?: React.ReactNode }) {
  const Title = title;
  return (
    <>
      <Title>{children ?? t("Get in touch")}</Title>
      <a className="correo" href={`mailto:${sitio.email}`}>
        {sitio.email}
      </a>
      <div className="redes">
        <Copy text={sitio.email} />
        <a className="enlazado" href={sitio.linkedin} target="_blank" rel="noopener">
          LinkedIn <Icon name="out" />
        </a>
        <a className="enlazado" href={sitio.instagram} target="_blank" rel="noopener">
          Instagram <Icon name="out" />
        </a>
        <span className="suave">{t(sitio.location)}</span>
      </div>
    </>
  );
}

export function Next({ to }: { to: Project | null }) {
  if (!to) return null;
  return (
    <nav className="contenido" aria-label={t("Next project")}>
      <Link href={`/work/${to.slug}`} className="siguiente">
        <span>{t("Next project")}</span>
        <strong>
          {to.title} <Icon name="arrow" />
        </strong>
      </Link>
    </nav>
  );
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
