import fs from "node:fs";
import path from "node:path";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd, Next } from "@/components/blocks";
import { Icon } from "@/components/icons";
import { Anvil } from "@/components/projects/anvil";
import { Generic } from "@/components/projects/generic";
import { LifeVest } from "@/components/projects/lifevest";
import { Uav } from "@/components/projects/uav";
import { Pair } from "@/components/record";
import { sitio } from "@/config/montyforge";
import { Project, project, projects, repos, repoTitle, sections, STATUS } from "@/lib/content";
import { CODE, local } from "@/lib/idioma";
import { alternates, idioma, lang, t } from "@/lib/texto";

type Params = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await idioma(params);
  const p = project((await params).slug);
  if (!p) return {};
  const own = `/p/${p.slug}/og.jpg`;
  const image = fs.existsSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "public", own)) ? own : "/brand/og.jpg";
  return {
    title: p.title,
    description: p.summary,
    alternates: alternates(`/work/${p.slug}`),
    openGraph: { title: p.title, description: p.summary, url: local(lang(), `/work/${p.slug}`), type: "article", images: [image], siteName: sitio.name },
    twitter: { card: "summary_large_image", title: p.title, description: p.summary, images: [image] },
  };
}

const OWN: Record<string, (props: { p: Project; children?: React.ReactNode }) => React.ReactNode> = {
  lifevest: LifeVest,
  anvil: Anvil,
  "autonomous-uav": Uav,
};

export default async function Page({ params }: Params) {
  await idioma(params);
  const p = project((await params).slug);
  if (!p) notFound();
  const { work, lab, showLab } = sections();
  const order = showLab ? (lab.includes(p) ? lab : work) : [...work, ...lab];
  const next = order.length > 1 ? order[(order.indexOf(p) + 1) % order.length] : null;
  const code = repos().filter((r) => p.repos?.includes(r.name));
  const Body = OWN[p.slug] ?? Generic;

  return (
    <article>
      <Body p={p}>
        {(code.length > 0 || p.documents) && (
          <Pair title={t("Code and documents")}>
            <ul className="filas">
              {code.map((r) => (
                <li key={r.name}>
                  <a href={r.url} target="_blank" rel="noopener">
                    <span className="quien">{r.language}</span>
                    <strong>
                      {repoTitle(r.name)}
                      <small>{t(r.description)}</small>
                    </strong>
                    <Icon name="out" />
                  </a>
                </li>
              ))}
              {p.documents?.map((d) => (
                <li key={d.url}>
                  <a href={d.url} target="_blank" rel="noopener">
                    <span className="quien">{t("Document")}</span>
                    <strong>{d.title}</strong>
                    <Icon name="out" />
                  </a>
                </li>
              ))}
            </ul>
          </Pair>
        )}
      </Body>
      <Next to={next} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: p.title,
          description: p.summary,
          url: `${sitio.url}${local(lang(), `/work/${p.slug}`)}`,
          inLanguage: CODE[lang()],
          image: `${sitio.url}${p.cover.src}`,
          dateCreated: p.dates.start,
          creativeWorkStatus: t(STATUS[p.status]),
          author: { "@type": "Person", name: sitio.author, url: sitio.url },
          contributor: p.collaborators.map((name) => ({ "@type": "Organization", name })),
        }}
      />
    </article>
  );
}
