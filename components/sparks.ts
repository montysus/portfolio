/**
 * El gesto de la marca: el golpe de la forja. Chispas que saltan de los dos lados de lo que cae.
 * Coordenadas del propio SVG; `k` ajusta el tamaño (1 = letras de 597 de alto).
 */
export function sparks(svg: SVGSVGElement, left: number, right: number, y: number, k: number, many = 26) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < many; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side < 0 ? left : right;
    const angle = (-Math.random() * 78 * Math.PI) / 180;
    const far = (170 + Math.random() * 420) * k;
    const long = (26 + Math.random() * 46) * k;
    const dx = side * Math.cos(angle) * far;
    const dy = Math.sin(angle) * far;
    const turn = (Math.atan2(dy, dx) * 180) / Math.PI;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", String(-long));
    line.setAttribute("x2", "0");
    line.setAttribute("stroke", "currentColor");
    line.setAttribute("stroke-width", String((8 + Math.random() * 9) * k));
    line.setAttribute("stroke-linecap", "round");
    svg.append(line);
    line.animate(
      [
        { transform: `translate(${x}px, ${y}px) rotate(${turn}deg)`, opacity: 1 },
        { transform: `translate(${x + dx * 0.75}px, ${y + dy * 0.8}px) rotate(${turn}deg) scale(.7)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${x + dx}px, ${y + dy * 0.6 + 90 * k}px) rotate(${turn + side * 50}deg) scale(.2)`, opacity: 0 },
      ],
      { duration: 380 + Math.random() * 320, easing: "cubic-bezier(.1,.7,.5,1)" },
    ).onfinish = () => line.remove();
  }
}
