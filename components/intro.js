// La entrada de Montyforge Cloud: la M y el yunque se apartan, en el hueco asoma «Montyforge» con las mismas letras que
// «Cloud», el martillo golpea dos veces y todo vuelve a su sitio. Menos de 2 s, una vez por sesion, se salta con un toque o una tecla y va encima de la pagina, asi que no retrasa la carga.
(function () {
  var T = 2750, ZOOM = 2120; // desde ZOOM, la camara se acerca a la M
  try {
    if (document.hidden || sessionStorage.getItem('intro') || matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return;
  } catch (e) { return; }
  const M = 'M6 32Q6 10 28 10Q38 10 45 18L229 236Q238 247 251 247Q264 247 274 236L452 26Q470 6 496 6H757Q781 6 781 30V111Q781 135 757 135H536Q508 135 491 155L276 409Q265 421 251 421Q237 421 227 409L129 293V567Q129 591 105 591H30Q6 591 6 567Z';
  const ENTERO = 'M282 210H597V227H756C727 310 660 340 585 355C555 363 531 392 531 428C531 455 542 475 558 486C575 499 592 507 609 514Q622 521 622 535V570Q622 591 601 591H545Q540 591 536 586C520 563 493 549 460 549C427 549 400 563 382 586Q378 591 372 591H318Q297 591 297 570V535Q297 520 310 514C330 506 350 496 368 481C382 468 387 452 387 434C387 410 378 394 364 380C350 366 332 356 310 349C282 340 262 328 262 304V230Q262 210 282 210Z';
  const el = (n, a, padre) => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', n);
    for (const k in a) e.setAttribute(k, a[k]);
    if (padre) padre.append(e);
    return e;
  };
  const capa = document.createElement('div');
  capa.className = 'intro';
  capa.setAttribute('aria-hidden', 'true');
  const PALABRA = 'M26 591Q0 591 0 565L0 197Q0 171 26 171L78 171Q104 171 120.8 190.8L193.2 276.2Q210 296 226.8 276.2L299.2 190.8Q316 171 342 171L394 171Q420 171 420 197L420 565Q420 591 394 591L350 591Q324 591 324 565L324 320Q324 314 320.1 318.6L226.8 428.2Q210 448 193.2 428.2L99.9 318.6Q96 314 96 320L96 565Q96 591 70 591ZM514.6 299.4Q533 281 559 281L693 281Q719 281 737.4 299.4L767.6 329.6Q786 348 786 374L786 498Q786 524 767.6 542.4L737.4 572.6Q719 591 693 591L559 591Q533 591 514.6 572.6L484.4 542.4Q466 524 466 498L466 374Q466 348 484.4 329.6ZM611.5 377Q591 377 576.5 391.5L576.5 391.5Q562 406 562 426.5L562 445.5Q562 466 576.5 480.5L576.5 480.5Q591 495 611.5 495L640.5 495Q661 495 675.5 480.5L675.5 480.5Q690 466 690 445.5L690 426.5Q690 406 675.5 391.5L675.5 391.5Q661 377 640.5 377ZM858 591Q832 591 832 565L832 307Q832 281 858 281L1049 281Q1075 281 1093.4 299.4L1123.6 329.6Q1142 348 1142 374L1142 565Q1142 591 1116 591L1072 591Q1046 591 1046 565L1046 426.5Q1046 406 1031.5 391.5L1031.5 391.5Q1017 377 996.5 377L938 377Q928 377 928 387L928 565Q928 591 902 591ZM1248 217Q1248 191 1274 191L1318 191Q1344 191 1344 217L1344 275Q1344 281 1350 281L1402 281Q1428 281 1428 307L1428 351Q1428 377 1402 377L1350 377Q1344 377 1344 383L1344 459.2Q1344 474 1354.5 484.5L1354.5 484.5Q1365 495 1379.8 495L1402 495Q1428 495 1428 521L1428 565Q1428 591 1402 591L1341 591Q1315 591 1296.6 572.6L1266.4 542.4Q1248 524 1248 498L1248 383Q1248 377 1242 377L1214 377Q1188 377 1188 351L1188 307Q1188 281 1214 281L1242 281Q1248 281 1248 275ZM1474 307Q1474 281 1500 281L1544 281Q1570 281 1570 307L1570 445.5Q1570 466 1584.5 480.5L1584.5 480.5Q1599 495 1619.5 495L1678 495Q1688 495 1688 485L1688 307Q1688 281 1714 281L1758 281Q1784 281 1784 307L1784 614Q1784 640 1765.6 658.4L1735.4 688.6Q1717 707 1691 707L1540 707Q1514 707 1514 681L1514 637Q1514 611 1540 611L1649.9 611Q1664 611 1674 601L1681.2 593.8Q1684 591 1680 591L1567 591Q1541 591 1522.6 572.6L1492.4 542.4Q1474 524 1474 498ZM1916 591Q1890 591 1890 565L1890 383Q1890 377 1884 377L1856 377Q1830 377 1830 351L1830 319Q1830 293 1856 293L1884 293Q1890 293 1890 287L1890 264Q1890 238 1908.4 219.6L1938.6 189.4Q1957 171 1983 171L2044 171Q2070 171 2070 197L2070 227Q2070 253 2044 253L2020.1 253Q2006 253 1996 263L1993.1 265.9Q1986 273 1986 283L1986 289Q1986 293 1990 293L2044 293Q2070 293 2070 319L2070 351Q2070 377 2044 377L1992 377Q1986 377 1986 383L1986 565Q1986 591 1960 591ZM2164.6 299.4Q2183 281 2209 281L2343 281Q2369 281 2387.4 299.4L2417.6 329.6Q2436 348 2436 374L2436 498Q2436 524 2417.6 542.4L2387.4 572.6Q2369 591 2343 591L2209 591Q2183 591 2164.6 572.6L2134.4 542.4Q2116 524 2116 498L2116 374Q2116 348 2134.4 329.6ZM2261.5 377Q2241 377 2226.5 391.5L2226.5 391.5Q2212 406 2212 426.5L2212 445.5Q2212 466 2226.5 480.5L2226.5 480.5Q2241 495 2261.5 495L2290.5 495Q2311 495 2325.5 480.5L2325.5 480.5Q2340 466 2340 445.5L2340 426.5Q2340 406 2325.5 391.5L2325.5 391.5Q2311 377 2290.5 377ZM2508 591Q2482 591 2482 565L2482 307Q2482 281 2508 281L2676 281Q2702 281 2702 307L2702 351Q2702 377 2676 377L2627.5 377Q2607 377 2592.5 391.5L2592.5 391.5Q2578 406 2578 426.5L2578 565Q2578 591 2552 591ZM2796.6 299.4Q2815 281 2841 281L3032 281Q3058 281 3058 307L3058 614Q3058 640 3039.6 658.4L3009.4 688.6Q2991 707 2965 707L2814 707Q2788 707 2788 681L2788 637Q2788 611 2814 611L2923.9 611Q2938 611 2948 601L2955.2 593.8Q2958 591 2954 591L2841 591Q2815 591 2796.6 572.6L2766.4 542.4Q2748 524 2748 498L2748 374Q2748 348 2766.4 329.6ZM2893.5 377Q2873 377 2858.5 391.5L2858.5 391.5Q2844 406 2844 426.5L2844 445.5Q2844 466 2858.5 480.5L2858.5 480.5Q2873 495 2893.5 495L2952 495Q2962 495 2962 485L2962 387Q2962 377 2952 377ZM3152.6 299.4Q3171 281 3197 281L3331 281Q3357 281 3375.4 299.4L3405.6 329.6Q3424 348 3424 374L3424 440Q3424 466 3398 466L3204 466Q3200 466 3200 470L3200 476Q3200 486 3207.1 493.1L3213.5 499.5Q3227 513 3246.1 513L3388 513Q3414 513 3414 539L3414 565Q3414 591 3388 591L3197 591Q3171 591 3152.6 572.6L3122.4 542.4Q3104 524 3104 498L3104 374Q3104 348 3122.4 329.6ZM3237.6 357Q3222 357 3211 368L3208.1 370.9Q3200 379 3200 390.5L3200 398Q3200 402 3204 402L3324 402Q3328 402 3328 398L3328 390.5Q3328 379 3319.9 370.9L3317 368Q3306 357 3290.4 357Z'; // la escribe diseno/letras.mjs
  // BORDE: donde empieza la palabra, medido desde la M (asoma por debajo de la barra).
  const BORDE = 425, TAM = .69, ANCHO = 3424 * TAM;
  const M_VA = Math.round((24 - (BORDE + ANCHO + 75 - 262)) / 2), Y_VA = 24 - M_VA; // lo que se mueve cada uno
  const svg = el('svg', { viewBox: '0 0 787 597', fill: 'currentColor' }, capa);
  const defs = el('defs', {}, svg);
  el('path', { d: 'M364 380L497 222Q507 210 523 210V150H6000V700H95Z' }, el('clipPath', { id: 'intro-detras' }, defs)); // lo que la M no tapa
  // Las letras son huecos en el fondo: detras hay «tinta» blanca y al final se aclara y se ve la pagina.
  const LEJOS = { x: -15000, y: -15000, width: 30000, height: 30000 };
  const hueco = el('mask', { id: 'intro-hueco', maskUnits: 'userSpaceOnUse', ...LEJOS }, defs);
  el('rect', { ...LEJOS, fill: '#fff' }, hueco);
  const tijera = (id, x) => el('rect', { x, y: -200, width: 6000, height: 1100 }, el('clipPath', { id }, defs));
  const desdeM = tijera('intro-desde-m', BORDE), hastaY = tijera('intro-hasta-y', 242 - 6000);
  const todo = el('g', {}, el('g', { color: '#000' }, hueco));
  const logo = todo.parentNode;
  el('path', { d: PALABRA, 'fill-rule': 'evenodd', transform: `translate(${BORDE + M_VA} 591) scale(${TAM}) translate(0 -591)` },
    el('g', { 'clip-path': 'url(#intro-hasta-y)' }, el('g', { 'clip-path': 'url(#intro-desde-m)' }, todo)));
  const tinta = el('rect', LEJOS, svg);
  el('rect', { ...LEJOS, class: 'intro-fondo', mask: 'url(#intro-hueco)' }, svg);
  const eme = el('path', { d: M }, todo);
  const marco = el('g', {}, todo); // el recorte se va con la M
  const yunque = el('g', {}, el('g', { 'clip-path': 'url(#intro-detras)' }, marco));
  el('path', { d: ENTERO }, yunque);
  const encima = el('g', {}, todo); // martillo y chispas: van con el yunque, sin recortar
  const martillo = el('g', { opacity: 0 }, encima);
  const maza = el('g', { transform: 'translate(-170 0)' }, martillo);
  // martillo de forja: cara cuadrada abajo, cuna arriba y mango de madera que se estrecha en el centro
  el('path', { d: 'M552 210H648Q660 210 660 198V154Q660 142 648 142H646V74Q646 66 643 58L624 6Q620 -6 608 -6H592Q580 -6 576 6L557 58Q554 66 554 74V142H552Q540 142 540 154V198Q540 210 552 210Z' }, maza); // cabeza
  el('path', { d: 'M640 80C715 80 772 91 852 91C925 91 955 76 1008 76Q1044 76 1044 106Q1044 136 1008 136C955 136 925 121 852 121C772 121 715 132 640 132Z' }, maza); // mango
  // chispas: siempre las mismas (azar con semilla), salen de los dos cantos de la cabeza y caen
  let semilla = 7;
  const azar = (a, b) => a + (b - a) * ((semilla = semilla * 16807 % 2147483647) / 2147483647);
  const chispas = [];
  for (const [golpe, n, fuerza] of [[780, 26, 1.1], [1240, 38, 1.4]]) {
    for (let i = 0; i < n; i++) {
      const izq = i % 2 === 0, ang = azar(-78, 8) * Math.PI / 180, v = azar(.8, 2.2) * fuerza, largo = azar(40, 120);
      chispas.push({
        golpe, vida: azar(230, 470), x: izq ? 362 : 498, y: azar(196, 214), vx: (izq ? -1 : 1) * Math.cos(ang) * v, vy: Math.sin(ang) * v,
        e: el('line', { x1: -largo, y1: 0, x2: 0, y2: 0, stroke: 'currentColor', 'stroke-width': Math.round(azar(12, 24)), 'stroke-linecap': 'round', opacity: 0 }, encima),
      });
    }
  }
  document.body.append(capa);

  const anima = (e, pasos) => e.animate(pasos.map(([t, props, easing]) => ({ offset: t / T, easing: easing || 'linear', ...props })), { duration: T, fill: 'both' });
  const muelle = 'cubic-bezier(.3,1.45,.45,1)', suave = 'cubic-bezier(.65,0,.2,1)', caida = 'cubic-bezier(.7,0,1,.6)', sube = 'cubic-bezier(.15,.75,.3,1)';
  const mueve = (x, y = 0) => ({ transform: `translate(${x}px,${y}px)` });
  const todas = [];
  todas.push(anima(logo, [[0, { opacity: 0 }, sube], [160, { opacity: 1 }], [T, { opacity: 1 }]]));
  const unidad = (matchMedia('(min-width: 721px) and (min-height: 461px)').matches ? 148 : 96) / 787;
  const S = Math.max(.6, Math.min(1.4, innerWidth * .46 / (1765 * unidad)));
  const z = (s, y = 0, x = 0) => ({ transform: `translate(${x}px,${y}px) translate(393px,298px) scale(${s}) translate(-393px,-298px)` });
  const abre = z(S, 0, -20 * S), golpe1 = z(S * 1.03, 14, -20 * S), golpe2 = z(S * 1.045, 22, -20 * S);
  const [PX, PY] = [355, 228]; // centro del trazo diagonal de la M
  const K = 1.12 * Math.hypot(innerWidth / 2 + 6, innerHeight / 2 + 12) / (57 * unidad);
  const zambullida = Array.from({ length: 10 }, (_, i) => {
    const u = (i + 1) / 10;
    return [ZOOM + (T - 100 - ZOOM) * u ** (1 / 1.7), { transform: `translate(0px,0px) translate(${PX}px,${PY}px) scale(${K ** u}) translate(${-PX}px,${-PY}px)` }];
  });
  zambullida.push([T, zambullida[9][1]]);
  todas.push(anima(todo, [[0, z(1)], [160, z(1), muelle], [580, abre], [780, abre], [802, golpe1, sube], [900, abre],
    [1240, abre], [1262, golpe2, sube], [1380, abre], [1600, abre, suave], [2090, z(1)], [ZOOM, z(1)], ...zambullida]));
  const izquierda = [[0, mueve(0)], [160, mueve(0), muelle], [580, mueve(M_VA)], [1600, mueve(M_VA), suave], [2090, mueve(0)], [T, mueve(0)]];
  todas.push(anima(eme, izquierda), anima(marco, izquierda), anima(desdeM, izquierda));
  const viaje = fin => [[0, mueve(0)], [160, mueve(0), muelle], [580, mueve(fin)], [780, mueve(fin), sube], [806, mueve(fin, 12), suave], [900, mueve(fin)],
    [1240, mueve(fin), sube], [1268, mueve(fin, 18), suave], [1380, mueve(fin)], [1600, mueve(fin), suave], [2090, mueve(0)], [T, mueve(0)]];
  todas.push(anima(yunque, viaje(Y_VA - M_VA)), anima(encima, viaje(Y_VA)), anima(hastaY, viaje(Y_VA)));
  const m = (g, o = 1) => ({ transform: `translate(840px,106px) rotate(${g}deg) translate(-840px,-106px)`, opacity: o });
  todas.push(anima(martillo, [[0, m(85, 0)], [330, m(85, 0), sube], [620, m(60), caida], [780, m(0), sube], [870, m(14), caida], [920, m(0), suave], [1100, m(74), caida], [1240, m(0), sube], [1330, m(11), caida], [1390, m(0)], [1470, m(0), suave], [1700, m(80, 0)], [T, m(80, 0)]]));
  for (const c of chispas) {
    const en = (u, o) => {
      const d = (1 - (1 - u) * (1 - u)) * c.vida * .72, g = .0026 * c.vida * c.vida * u * u / 2;
      const ang = Math.atan2(c.vy * (1 - u) + .0026 * c.vida * u * .6, c.vx * (1 - u) + .0001 * Math.sign(c.vx));
      return { transform: `translate(${c.x + c.vx * d}px,${c.y + c.vy * d + g}px) rotate(${ang * 180 / Math.PI}deg) scale(${1 - u * .75},${1 - u * .5})`, opacity: o };
    };
    todas.push(anima(c.e, [[0, en(0, 0)], [c.golpe - 2, en(0, 0)], ...[0, .2, .4, .6, .8].map(u => [c.golpe + u * c.vida, en(u, u < .5 ? 1 : 1.6 - u * 1.4)]), [c.golpe + c.vida, en(1, 0)], [T, en(1, 0)]]));
  }
  todas.push(anima(tinta, [[0, { opacity: 1 }], [1600, { opacity: 1 }, 'cubic-bezier(.3,0,.5,1)'], [2000, { opacity: .24 }], [ZOOM, { opacity: .24 }], [2620, { opacity: 0 }], [T, { opacity: 0 }]]));
  const final = anima(capa, [[0, { opacity: 1 }], [T - 100, { opacity: 1 }], [T, { opacity: 0 }]]);
  todas.push(final);
  let quitada = false;
  const quita = () => {
    if (quitada) return;
    quitada = true;
    try { sessionStorage.setItem('intro', '1'); } catch (e) { /* privado */ }
    capa.remove();
    removeEventListener('keydown', salta, true);
  };
  function salta(ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    removeEventListener('keydown', salta, true);
    capa.style.pointerEvents = 'none';
    final.cancel();
    capa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = quita;
  }
  final.onfinish = quita;
  for (const a of todas) a.playbackRate = 1.38; // dura 1,99 s
  addEventListener('keydown', salta, true);
  capa.addEventListener('pointerdown', salta);
  setTimeout(quita, 4000); // por si algo falla: la web nunca se queda tapada
})();