"use client";

import { useEffect, useState } from "react";

// La primera pagina se pinta ya entera; el fundido es solo al pasar de una a otra.
let first = true;

/** Transición entre páginas y textos que aparecen al llegar. Sin JavaScript todo se ve. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [enter] = useState(() => !first);
  useEffect(() => {
    first = false;
    const items = document.querySelectorAll<HTMLElement>("[data-asoma]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.asoma = "ya";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    for (const el of items) {
      // Lo que ya está a la vista no se esconde nunca.
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.dataset.asoma = "espera";
      io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return <div className={enter ? "entra-pagina" : undefined}>{children}</div>;
}
