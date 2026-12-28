import "../globals.css";

import fs from "node:fs";
import path from "node:path";

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Idioma, Link } from "@/components/idioma";

import { Nav } from "@/components/nav";
import { sitio } from "@/config/montyforge";
import { library, MIN_PIECES, sections } from "@/lib/content";
import { CODE, LANGS, local } from "@/lib/idioma";
import { alternates, CLIENT, idioma, t } from "@/lib/texto";

const geist = localFont({
  src: "../fonts/geist.woff2",
  variable: "--fuente",
  weight: "100 900",
});

type Params = { params: Promise<{ lang: string }> };

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

const common: Metadata = {
  metadataBase: new URL(sitio.url),
  keywords: ["Antonio Montero", "Robotics", "Engineering", "Creator", "Drone Operator"],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
  twitter: { card: "summary_large_image", title: `${sitio.name} | ${sitio.author}`, images: ["/brand/og.jpg"] },
  verification: { google: "53W47-31sREb9OsxJLHH2_cTluxxNM7wfV6DsXwviBA" },
  authors: [{ name: sitio.author }],
  category: "Technology",
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const lang = await idioma(params);
  return {
    ...common,
    title: { default: t("Montyforge | Antonio Montero, robotics engineer"), template: `%s | ${sitio.name}` },
    description: t(sitio.description),
    alternates: alternates("/"),
    openGraph: {
      title: t("Montyforge | Antonio Montero, robotics engineer and drone operator"),
      description: t(sitio.description),
      url: local(lang, "/"),
      siteName: sitio.name,
      locale: { en: "en_US", es: "es_ES", no: "nb_NO" }[lang],
      type: "website",
      images: [{ url: "/brand/og.jpg", width: 1200, height: 630, alt: t("The Anvil III claw above the name Montyforge") }],
    },
  };
}

export const viewport: Viewport = { themeColor: "#0a0a0a", colorScheme: "dark", viewportFit: "cover" };

/** La entrada va en línea para que no haya destello ni una petición más antes de pintar. */
const intro = fs.readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), "components", "intro.js"), "utf8");

export default async function RootLayout({ children, params }: Readonly<{ children: React.ReactNode }> & Params) {
  const lang = await idioma(params);
  const { showLab } = sections();
  const nav = [
    { href: "/work", label: t("Work") },
    ...(showLab ? [{ href: "/lab", label: t("Lab") }] : []),
    ...(library().flatMap((x) => x.items).length >= MIN_PIECES ? [{ href: "/library", label: t("Library") }] : []),
    { href: "/about", label: t("About") },
    { href: "/contact", label: t("Contact") },
  ];
  return (
    <html lang={CODE[lang]} className={geist.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: intro }} />
        <Idioma lang={lang} words={CLIENT[lang]}>
        <a className="boton principal salto" href="#content">
          {t("Skip to content")}
        </a>
        <Nav items={nav} />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <footer className="pie">
          <div className="contenido">
            <span>
              © {new Date().getFullYear()} {sitio.author}, {t(sitio.location)}
            </span>
            <Link href="/contact">{t("Contact")}</Link>
          </div>
        </footer>
        </Idioma>
      </body>
    </html>
  );
}
