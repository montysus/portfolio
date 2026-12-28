/**
 * Las letras de Montyforge: el mismo trazo que «Cloud» en Montyforge Cloud (96 de grosor, chaflanes a 45 grados,
 * esquinas de radio 26, base en 591). Escribe components/letras.ts. Uso: node diseno/letras.mjs
 */
import fs from "node:fs";
import path from "node:path";

const HUECO = 46; // aire entre letras, el de «Cloud»

// Cada letra: ancho y contornos. Un contorno es una lista de vertices; el tercer numero cambia su radio.
const LETRAS = {
  M: [420, [[0, 591], [0, 171], [104, 171], [210, 296], [316, 171], [420, 171], [420, 591], [324, 591], [324, 314, 6], [210, 448], [96, 314, 6], [96, 591]]],
  o: [320, [[67, 281], [253, 281], [320, 348], [320, 524], [253, 591], [67, 591], [0, 524], [0, 348]], [[125, 377], [96, 406], [96, 466], [125, 495], [195, 495], [224, 466], [224, 406], [195, 377]]],
  n: [310, [[0, 591], [0, 281], [243, 281], [310, 348], [310, 591], [214, 591], [214, 406], [185, 377], [96, 377, 10], [96, 591]]],
  t: [240, [[60, 191], [156, 191], [156, 281, 6], [240, 281], [240, 377], [156, 377, 6], [156, 474], [177, 495], [240, 495], [240, 591], [127, 591], [60, 524], [60, 377, 6], [0, 377], [0, 281], [60, 281, 6]]],
  y: [310, [[0, 281], [96, 281], [96, 466], [125, 495], [214, 495, 10], [214, 281], [310, 281], [310, 640], [243, 707], [40, 707], [40, 611], [190, 611], [210, 591, 4], [67, 591], [0, 524]]],
  f: [240, [[60, 591], [60, 377, 6], [0, 377], [0, 293], [60, 293, 6], [60, 238], [127, 171], [240, 171], [240, 253], [176, 253], [156, 273], [156, 293, 4], [240, 293], [240, 377], [156, 377, 6], [156, 591]]],
  r: [220, [[0, 591], [0, 281], [220, 281], [220, 377], [125, 377], [96, 406], [96, 591]]],
  g: [310, [[67, 281], [310, 281], [310, 640], [243, 707], [40, 707], [40, 611], [190, 611], [210, 591, 4], [67, 591], [0, 524], [0, 348]], [[125, 377], [96, 406], [96, 466], [125, 495], [214, 495, 10], [214, 377, 10]]],
  e: [320, [[67, 281], [253, 281], [320, 348], [320, 466], [96, 466, 4], [96, 486], [123, 513], [310, 513], [310, 591], [67, 591], [0, 524], [0, 348]], [[118, 357], [96, 379], [96, 402, 4], [224, 402, 4], [224, 379], [202, 357]]],
};

const n1 = (v) => String(Math.round(v * 10) / 10);

/** Contorno cerrado con cada esquina redondeada como en la marca: una curva Q sobre el vertice. */
function contorno(puntos) {
  const n = puntos.length;
  let d = "";
  puntos.forEach(([x, y, radio = 26], i) => {
    const [ax, ay] = puntos[(i + n - 1) % n];
    const [bx, by] = puntos[(i + 1) % n];
    const la = Math.hypot(ax - x, ay - y);
    const lb = Math.hypot(bx - x, by - y);
    const r = Math.min(radio, la / 2, lb / 2);
    d += `${i ? "L" : "M"}${n1(x + ((ax - x) / la) * r)} ${n1(y + ((ay - y) / la) * r)}Q${n1(x)} ${n1(y)} ${n1(x + ((bx - x) / lb) * r)} ${n1(y + ((by - y) / lb) * r)}`;
  });
  return `${d}Z`;
}

let x = 0;
const letras = [..."Montyforge"].map((c) => {
  const [ancho, ...contornos] = LETRAS[c];
  const letra = { c, x, w: ancho, d: contornos.map(contorno).join("") };
  x += ancho + HUECO;
  return letra;
});

const salida = `// Generado por diseno/letras.mjs. No editar a mano.
/** «Montyforge» con el trazo de Montyforge Cloud. Cada letra se dibuja en su x; la base esta en y=591. */
export const LETRAS = ${JSON.stringify(letras, null, 2)};
export const ANCHO = ${x - HUECO};
`;
fs.writeFileSync(path.join(import.meta.dirname, "..", "components", "letras.ts"), salida);

// La entrada va en linea en la pagina y necesita la palabra entera en un solo trazado.
const palabra = [..."Montyforge"].reduce(
  (a, c) => {
    const [ancho, ...contornos] = LETRAS[c];
    a.d += contornos.map((k) => contorno(k.map(([px, py, r]) => [px + a.x, py, r]))).join("");
    a.x += ancho + HUECO;
    return a;
  },
  { d: "", x: 0 },
).d;
const intro = path.join(import.meta.dirname, "..", "components", "intro.js");
fs.writeFileSync(intro, fs.readFileSync(intro, "utf8").replace(/const PALABRA = '[^']*'/, `const PALABRA = '${palabra}'`));
