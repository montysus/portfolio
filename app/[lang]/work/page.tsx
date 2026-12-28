
import { Works } from "@/components/works";
import { sections } from "@/lib/content";
import { idioma, meta, t } from "@/lib/texto";

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params) {
  await idioma(params);
  return meta("Work", "Work by Antonio Montero: a life vest release system for rescue drones, the Anvil III payload claw and an autonomous drone with its digital twin.", "/work");
}

export default async function Work({ params }: Params) {
  await idioma(params);
  const { work, lab, showLab } = sections();
  return (
    <>
      <header className="contenido titulo-pagina">
        <h1>{t("Work")}</h1>
      </header>
      <section className="contenido bloque">
        <Works items={work} />
      </section>
      {!showLab && lab.length > 0 && (
        <section className="contenido bloque">
          <h2>{t("In progress")}</h2>
          <Works items={lab} level="h3" />
        </section>
      )}
    </>
  );
}
