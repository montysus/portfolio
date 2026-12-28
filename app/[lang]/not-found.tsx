"use client";

import Image from "next/image";

import { Link, useT } from "@/components/idioma";

export default function NotFound() {
  const { t } = useT();
  return (
    <section className="solo perdida contenido">
      <Image src="/p/hero/00.webp" alt="" width={1119} height={762} sizes="(max-width: 800px) 100vw, 760px" priority />
      <h1>{t("Page not found")}</h1>
      <p className="texto suave">{t("This page does not exist or has moved.")}</p>
      <Link className="boton principal" href="/">
        {t("Back to home")}
      </Link>
    </section>
  );
}
