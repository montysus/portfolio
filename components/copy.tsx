"use client";

import { useRef, useState } from "react";

import { sparks } from "./sparks";
import { useT } from "./idioma";

/** Copia el correo de un golpe: el mismo gesto de la entrada. */
export function Copy({ text, label = "Copy address" }: { text: string; label?: string }) {
  const { t } = useT();
  const svg = useRef<SVGSVGElement>(null);
  const [done, setDone] = useState(false);
  return (
    <span className="copia">
      <button
        type="button"
        className="boton"
        onClick={async (e) => {
          const b = e.currentTarget;
          try {
            await navigator.clipboard.writeText(text);
          } catch {
            return; // sin permiso: el enlace del correo sigue ahi
          }
          setDone(true);
          window.setTimeout(() => setDone(false), 2000);
          if (svg.current) sparks(svg.current, 8, b.offsetWidth - 8, b.offsetHeight - 6, 0.16, 18);
        }}
      >
        {t(done ? "Copied" : label)}
      </button>
      <svg ref={svg} aria-hidden="true" />
      <span className="oculto" role="status">
        {done && t("Copied")}
      </span>
    </span>
  );
}
