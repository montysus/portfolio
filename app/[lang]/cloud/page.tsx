import Image from "next/image";

import { Icon } from "@/components/icons";
import { sitio } from "@/config/montyforge";
import { idioma, meta, t } from "@/lib/texto";

type Params = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Params) {
  await idioma(params);
  return meta("Montyforge Cloud", "Montyforge Cloud is the private platform behind Montyforge: files, photos, 3D models, code and video in one place.", "/cloud");
}

export default async function Cloud({ params }: Params) {
  await idioma(params);
  return (
    <>
      <header className="contenido titulo-pagina">
        <h1>Montyforge Cloud</h1>
        <p>{t("Private platform, developed in-house, to store and review projects: files, 3D models, video and code, on a self-hosted server.")}</p>
      </header>

      <section className="contenido bloque nube-fotos">
        <figure>
          <Image src="/p/cloud/files.webp" alt={t("A project folder open in Montyforge Cloud, with images, a 3D model and documents")} width={2000} height={1250} sizes="(max-width: 1280px) 100vw, 1280px" />
          <Image className="de-cerca" src="/p/cloud/files-s.webp" alt={t("Four files of the same folder, up close")} width={984} height={960} sizes="100vw" />
        </figure>
        <figure className="movil">
          <Image src="/p/cloud/phone.webp" alt={t("Montyforge Cloud on a phone")} width={780} height={1688} priority sizes="(max-width: 800px) 60vw, 300px" />
        </figure>
      </section>

      <section className="contenido bloque">
        <figure>
          <Image src="/p/cloud/model.webp" alt={t("A 3D model open in the Montyforge Cloud viewer")} width={2000} height={1250} sizes="(max-width: 1280px) 100vw, 1280px" />
          <figcaption>{t("3D model opened directly in the viewer.")}</figcaption>
        </figure>
      </section>

      <section className="contenido bloque dos">
        <h2>{t("Private by default")}</h2>
        <div className="texto">
          <p>{t("Photos, video, PDF and 3D models open on the platform, with no download.")}</p>
          <p>{t("Projects appear on this site only once they have been selected, reviewed and published.")}</p>
          <p className="suave">{t("The screens show sample files. The interface is in Spanish.")}</p>
        </div>
      </section>

      <section className="contenido bloque">
        {sitio.cloudUrl ? (
          <a className="privado" href={sitio.cloudUrl}>
            <Icon name="lock" /> {t("Private access, invited devices only")}
          </a>
        ) : (
          <p className="privado">
            <Icon name="lock" /> {t("Private. It only opens on invited devices.")}
          </p>
        )}
      </section>
    </>
  );
}
