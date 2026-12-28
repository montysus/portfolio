// Lleva las variables y la marca de esta carpeta a Montyforge Cloud.
// node diseno/sincronizar.mjs <carpeta-de-la-nube> [--comprobar]
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const [destino, modo] = process.argv.slice(2);
if (!destino) {
  console.error("Uso: node diseno/sincronizar.mjs <carpeta-de-la-nube> [--comprobar]");
  process.exit(2);
}
const comprobar = modo === "--comprobar";

const bloque = (css) => css.match(/:root\s*\{[^}]*\}/)[0];
const variables = (css) => [...bloque(css).matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]);

const SOLO_WEB = new Set(["--foto"]);
const rutaEstilo = path.join(destino, "web", "estilo.css");
const estilo = readFileSync(rutaEstilo, "utf8");
let raiz = bloque(estilo);
const distintas = [];
for (const [nombre, valor] of variables(readFileSync(path.join(aqui, "tokens.css"), "utf8"))) {
  if (SOLO_WEB.has(nombre)) continue;
  const re = new RegExp(`(${nombre}\\s*:\\s*)([^;]+)(;)`);
  const antes = raiz.match(re)?.[2].trim();
  if (antes === valor) continue;
  distintas.push(`${nombre}: ${antes ?? "(falta)"} -> ${valor}`);
  raiz = antes ? raiz.replace(re, `$1${valor}$3`) : raiz.replace(/\}$/, `  ${nombre}: ${valor};\n}`);
}

const marca = readFileSync(path.join(aqui, "marca", "mf.svg"), "utf8");
const rutaMarca = path.join(destino, "web", "marca", "mf.svg");
const marcaDistinta = readFileSync(rutaMarca, "utf8").replace(/\r\n/g, "\n") !== marca.replace(/\r\n/g, "\n");
if (marcaDistinta) distintas.push("marca/mf.svg");

if (!distintas.length) console.log("La nube y la web comparten el mismo diseño.");
else if (comprobar) {
  console.log("Diferencias:\n  " + distintas.join("\n  "));
  process.exit(1);
} else {
  writeFileSync(rutaEstilo, estilo.replace(bloque(estilo), () => raiz));
  if (marcaDistinta) writeFileSync(rutaMarca, marca);
  console.log("Actualizado en la nube:\n  " + distintas.join("\n  "));
}
