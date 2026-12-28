import data from "@/content/data/flights.json";
import { t } from "@/lib/texto";

const { real } = data as unknown as { real: number[][] };

const path = (pts: number[][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const box = (pts: number[][]) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

/** El vuelo de verdad visto desde arriba, y el mismo vuelo repetido por el gemelo. */
export function RealFlight() {
  const flown = real.map((r) => [r[1] * 10, -r[2] * 10]);
  const twin = real.map((r) => [r[4] * 10, -r[5] * 10]);
  const [x0, y0, x1, y1] = box([...flown, ...twin]);
  return (
    <figure className="desde-arriba">
      <svg viewBox={`${x0 - 12} ${y0 - 12} ${x1 - x0 + 24} ${y1 - y0 + 24}`} role="img" aria-label={t("Path of the real flight seen from above, with the digital twin on top")}>
        <path className="traza" d={path(flown)} vectorEffect="non-scaling-stroke" />
        <path className="plan" d={path(twin)} vectorEffect="non-scaling-stroke" />
        <circle cx={flown[0][0]} cy={flown[0][1]} r={4} />
      </svg>
      <figcaption>{t("The real flight from above, 272 seconds. The grey dashes show the digital twin.")}</figcaption>
    </figure>
  );
}
