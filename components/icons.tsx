import { ANCHO, LETRAS } from "./letras";

/* Trazos de 1,5 con puntas redondas, como en Montyforge Cloud. */
const PATHS = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  out: "M7 17 17 7M8 7h9v9",
  menu: "M4 8.5h16M4 15.5h16",
  close: "M6 6l12 12M18 6 6 18",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  play: "M7 4.5v15l12.5-7.5z",
  pause: "M8 5v14M16 5v14",
  lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11",
  code: "M8.5 7l-5 5 5 5M15.5 7l5 5-5 5",
  again: "M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.500 4v4h4",
  full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  sound: "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6",
  mute: "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 10l4 4M20 10l-4 4",
  data: "M4 17l5-6 4 3 7-8M4 20.500h16",
  cube: "M12 3l8 4.5v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9",
};

export function Icon({
  name,
  filled,
}: {
  name: keyof typeof PATHS;
  filled?: boolean;
}) {
  return (
    <svg className={filled ? "ico lleno" : "ico"} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** El logo (diseno/marca/mf.svg). */
export function Mark() {
  return (
    <svg className="mf" viewBox="0 0 787 597" aria-hidden="true">
      <path d="M6 32Q6 10 28 10Q38 10 45 18L229 236Q238 247 251 247Q264 247 274 236L452 26Q470 6 496 6H757Q781 6 781 30V111Q781 135 757 135H536Q508 135 491 155L276 409Q265 421 251 421Q237 421 227 409L129 293V567Q129 591 105 591H30Q6 591 6 567Z" />
      <path d="M364 380L497 222Q507 210 523 210H597V227H756C727 310 660 340 585 355C555 363 531 392 531 428C531 455 542 475 558 486C575 499 592 507 609 514Q622 521 622 535V570Q622 591 601 591H545Q540 591 536 586C520 563 493 549 460 549C427 549 400 563 382 586Q378 591 372 591H318Q297 591 297 570V535Q297 520 310 514C330 506 350 496 368 481C382 468 387 452 387 434C387 410 378 394 364 380Z" />
    </svg>
  );
}

/** «Montyforge» con las letras de la marca, a la misma escala que la MF. */
export function Word() {
  return (
    <svg className="palabra" viewBox={`0 0 ${ANCHO} 597`} aria-hidden="true">
      {LETRAS.map((l) => (
        <path key={l.x} transform={`translate(${l.x} 0)`} fillRule="evenodd" d={l.d} />
      ))}
    </svg>
  );
}
