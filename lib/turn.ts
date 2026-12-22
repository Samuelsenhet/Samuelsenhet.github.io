/**
 * How one page opens over another (components/Turn.tsx), kept pure so
 * `npm run check` can pin it.
 */

/** Seconds a page takes to open or close (the approved sketch's slider). */
export const PAGE_OPEN_S = 0.8;

/** The page above: a project's list, an article's list, or home. */
export const parentOf = (path: string) => {
  const [first, second] = path.split('/').filter(Boolean);
  return second ? `/${first}/` : '/';
};

/** Home and the page above are the way back: the page you leave shrinks away instead of a new one growing. */
export const isBack = (from: string, to: string) => from !== to && (to === '/' || parentOf(from) === to);

type Box = { left: number; top: number; right: number; bottom: number };

/**
 * The clip a page opens with, from and to: out of the box of what was pressed,
 * or, when that is not on screen, a circle from a point.
 */
export function openShape(box: Box | null, x: number, y: number, w: number, h: number): [string, string] {
  if (box && box.right > box.left && box.bottom > 0 && box.top < h) {
    const edge = (n: number) => `${Math.max(0, n)}px`;
    return [
      `inset(${edge(box.top)} ${edge(w - box.right)} ${edge(h - box.bottom)} ${edge(box.left)} round 5px)`,
      'inset(0px 0px 0px 0px round 0px)',
    ];
  }
  const reach = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y)));
  return [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`];
}
