"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { bare } from "@/lib/idioma";

import { Icon, Mark, Word } from "./icons";
import { Langs, Link, useT } from "./idioma";

type Item = { href: string; label: string };

/** Barra mínima. En móvil, menú a pantalla completa (popover: funciona también sin JavaScript). */
export function Nav({ items }: { items: Item[] }) {
  const { t } = useT();
  const path = bare(usePathname());
  const menu = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [tone, setTone] = useState<string>(); // fondo de la seccion clara que hay debajo; vacio si es oscura
  const current = (href: string) =>
    path === href || path.startsWith(`${href}/`) ? "page" : undefined;

  useEffect(() => {
    const lit = [...document.querySelectorAll<HTMLElement>("main .claro")];
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const under = lit.find((el) => {
        const b = el.getBoundingClientRect();
        return b.top <= 32 && b.bottom > 32;
      });
      setTone(under ? getComputedStyle(under).getPropertyValue("--barra").trim() : "");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);

  useEffect(() => {
    const el = menu.current;
    if (el?.matches(":popover-open")) el.hidePopover();
  }, [path]);

  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    // Con el menú abierto, lo de detrás no recibe el foco.
    const onToggle = () => {
      const open = el.matches(":popover-open");
      document.documentElement.style.overflow = open ? "hidden" : "";
      document
        .querySelectorAll<HTMLElement>("main, footer, .barra > .marca, .abre-menu")
        .forEach((n) => (n.inert = open));
    };
    el.addEventListener("toggle", onToggle);
    return () => el.removeEventListener("toggle", onToggle);
  }, []);

  const links = [...items, { href: "/cloud", label: "Montyforge Cloud" }];
  const list = (
    <ul>
      {links.map((i) => (
        <li key={i.href} className={i.href === "/cloud" ? "nube" : undefined}>
          <Link href={i.href} aria-current={current(i.href)}>
            {i.href === "/cloud" && <Icon name="lock" />}
            <span>{i.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <nav className="barra" aria-label={t("Main")} data-bajada={scrolled || undefined} data-tono={tone === undefined ? undefined : tone ? "claro" : "oscuro"} style={tone ? ({ "--fondo": tone } as React.CSSProperties) : undefined}>
        <Link href="/" className="marca" aria-label={t("Montyforge, home")}>
          <Mark />
          <Word />
        </Link>
        {list}
        <Langs />
        <button type="button" className="abre-menu" popoverTarget="menu" aria-label={t("Open menu")}>
          <Icon name="menu" />
        </button>
      </nav>
      <div ref={menu} id="menu" popover="auto" className="menu">
        <div className="alto">
          <Link href="/" className="marca" aria-label={t("Montyforge, home")}>
            <Mark />
            <Word />
          </Link>
          <button type="button" className="redondo" popoverTarget="menu" popoverTargetAction="hide" aria-label={t("Close menu")}>
            <Icon name="close" />
          </button>
        </div>
        <nav aria-label={t("Menu")} style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          {list}
        </nav>
      </div>
    </>
  );
}
