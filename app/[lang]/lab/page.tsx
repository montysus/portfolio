import { redirect } from "next/navigation";

import { Works } from "@/components/works";
import { sections } from "@/lib/content";
import { local } from "@/lib/idioma";
import { idioma, lang, meta, t } from "@/lib/texto";

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params) {
  await idioma(params);
  return meta("Lab", "Work in progress and experiments by Antonio Montero, with their current state.", "/lab");
}

export default async function Lab({ params }: Params) {
  await idioma(params);
  const { lab, showLab } = sections();
  // Con menos de tres piezas no se enseña vacío: esos proyectos están en Work.
  if (!showLab) redirect(local(lang(), "/work"));
  return (
    <>
      <header className="contenido titulo-pagina">
        <h1>{t("Lab")}</h1>
        <p>{t("Work in progress and experiments.")}</p>
      </header>
      <section className="contenido bloque">
        <Works items={lab} />
      </section>
    </>
  );
}
