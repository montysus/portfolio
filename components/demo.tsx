"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { TOOLS } from "@/lib/tools";

import { Icon } from "./icons";
import { useT } from "./idioma";

const Bench = dynamic(() => import("./bench").then((m) => m.Bench), { ssr: false });

/** La demo de una herramienta: una imagen fija hasta que se pulsa el botón. Al cerrar la ficha, se apaga. */
export function Demo({ id }: { id: string }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const tool = TOOLS.find((t) => t.id === id)!;

  useEffect(() => {
    const sheet = box.current?.closest("details");
    const shut = () => !sheet!.open && setOpen(false);
    sheet?.addEventListener("toggle", shut);
    return () => sheet?.removeEventListener("toggle", shut);
  }, []);
  useEffect(() => {
    if (open) box.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div ref={box} className="demo" tabIndex={-1}>
      {open ? (
        <Bench id={id} />
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tool.still!.src} alt={t(tool.still!.alt)} width={1586} height={866} loading="lazy" decoding="async" />
          <div className="acciones">
            <button type="button" className="boton principal" onClick={() => setOpen(true)}>
              <Icon name="play" filled /> {t("Open demo")}<span className="oculto">: {tool.name}</span>
            </button>
            <p className="suave">{t(tool.does!)}</p>
          </div>
        </>
      )}
    </div>
  );
}

/** La portada enlaza a una ficha concreta (/about#px4): llega abierta. */
export function OpenByHash() {
  useEffect(() => {
    const open = () => {
      const el = document.getElementById(window.location.hash.slice(1));
      if (!(el instanceof HTMLDetailsElement)) return;
      el.open = true;
      el.scrollIntoView({ block: "start" });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return null;
}
