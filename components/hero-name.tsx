import { LETRAS } from "./letras";
import { Primera } from "./primera";

/** Garra real de Anvil III, quieta sobre el nombre. La versión que cogía y soltaba la letra sigue en release.tsx. */
const FRAME = { w: 1119, h: 762, cx: 490, cy: 500 };
const K = 320 / 262;
const TOP = 436 - 470 - FRAME.cy * K;

function Name({ lines }: { lines: 1 | 2 }) {
  const under = lines === 1 ? 6 : 1; // la letra que queda debajo de la garra
  const cut = LETRAS[5].x;
  const width = lines === 1 ? LETRAS[9].x + LETRAS[9].w : cut - 46;
  const height = (lines === 1 ? 716 : 1306) - TOP;
  return (
    <div className={`nombre ${lines === 1 ? "una" : "dos"}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <div
        className="garra"
        style={{ left: `${((LETRAS[under].x + 160 - FRAME.cx * K) / width) * 100}%`, width: `${((FRAME.w * K) / width) * 100}%`, aspectRatio: `${FRAME.w} / ${FRAME.h}` }}
      >
        <Primera src="/p/hero/10.webp" alt="" width={FRAME.w} height={FRAME.h} />
      </div>
      <svg viewBox={`0 ${TOP} ${width} ${height}`} aria-hidden="true">
        {LETRAS.map((l, i) => (
          <path key={i} transform={lines === 1 || i < 5 ? `translate(${l.x} 0)` : `translate(${l.x - cut} 590)`} fillRule="evenodd" d={l.d} />
        ))}
      </svg>
    </div>
  );
}

export function HeroName({ children }: { children: React.ReactNode }) {
  return (
    <section className="portada contenido">
      <Name lines={1} />
      <Name lines={2} />
      <div className="dice">{children}</div>
    </section>
  );
}
