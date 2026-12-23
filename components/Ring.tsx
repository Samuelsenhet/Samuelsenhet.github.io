const DOTS = 18;
const at = (i: number, f: (a: number) => number) => `${(50 + 47.5 * f((i / DOTS) * Math.PI * 2 - Math.PI / 2)).toFixed(3)}%`;

/** Prata Öppet's circle: a session is fifteen to twenty men. Stands inside something square and positioned. */
export function Ring() {
  return Array.from({ length: DOTS }, (_, i) => <i key={i} style={{ left: at(i, Math.cos), top: at(i, Math.sin) }} aria-hidden />);
}
