/**
 * The timing of the home page's story (components/flow/Flow.tsx), kept pure so
 * `npm run check` can pin it. Every time is in screens of scroll.
 */

/** What the menu calls each stretch of the page. */
export const SECTIONS = ['home', 'enhet studio', 'about me', 'the machine', "things i've built", 'say hi'] as const;
export type Section = (typeof SECTIONS)[number];

/** Set by eye in the approved sketch (scratch/gsap-flode, "Kopiera värden"). */
export const MOTION = {
  /** Seconds the scene glides after the scroll. */
  SCRUB_SMOOTH_S: 0.7,
  /** The arrows' pace: seconds per screen. */
  NEXT_S_PER_SCREEN: 1.1,
  /** How high the apps jump, in screens, and how far apart they come. */
  FLY_ARC: 0.16,
  FLY_STAGGER: 0.12,
  TILT_MAX_DEG: 8,
  THROW_BACK_S: 1.1,
} as const;

/** The apps that travel through the page (content/apps.ts). */
export const FLYERS = 5;

export type StoryInput = {
  books: number;
  nights: number;
  /** Nights that got something merged. The last of them is the peak. */
  merged: number;
  ads: number;
  /** Whether the ads fit side by side; otherwise they come one at a time. */
  adsInRow: boolean;
};

export type Story = {
  length: number;
  /** Where the arrows stop, each where its part is finished. */
  stops: number[];
  marks: { section: Section; t: number }[];
  /** When each book stands open. */
  shelf: number[];
  /** From when to when the ground is dark. */
  dark: [number, number];
  /** Seconds-of-scroll the nights take to light, and one book's share of the shelf. */
  nightsFor: number;
  bookStep: number;
  /** When each beat begins. `green` is null when no night got merged. */
  at: Record<'zoom' | 'lift' | 'words' | 'fall' | 'night' | 'quiet' | 'flood' | 'ebb' | 'ads' | 'adsOut' | 'shelf' | 'books' | 'lights', number> & {
    green: number | null;
  };
};

export function story({ books, nights, merged, ads, adsInRow }: StoryInput): Story {
  const stops = [0, 1.95];
  const lift = 2.25;
  // About me: the apps land, the words are written around them, then held to be read.
  stops.push(lift + 2.7);
  const fall = lift + 3.35;
  const night = fall + 1.65;

  const nightsFor = nights === 0 ? 0 : nights === 1 ? 0.3 : 1.7;
  let t = night + (nights ? nightsFor + 0.2 : 0);
  stops.push(t + 0.05);
  const quiet = (t += 0.3);
  const green = merged > 0 ? quiet + 0.55 : null;
  const flood = quiet + 1;
  const ebb = flood + 2;
  if (green === null) t += 0.3;
  else {
    stops.push(flood + 1.45);
    t = ebb + 0.75;
  }

  const adsAt = t;
  if (ads && adsInRow) {
    stops.push(t + 1.3);
    t += 2;
  } else
    for (let i = 0; i < ads; i++) {
      stops.push(t + 0.6);
      t += 1.1;
    }
  const adsOut = t;
  if (ads) t += 0.55;

  const shelf = t;
  t += 1.05 + (books ? (FLYERS - 1) * MOTION.FLY_STAGGER * 0.6 : 0);
  const at = t;
  // Half a screen a book, less when there are many, so a full shelf still ends.
  const bookStep = books ? Math.min(0.5, 6 / books) : 0.8;
  const open = Array.from({ length: Math.max(1, books) }, (_, i) => at + (i + 0.55) * bookStep);
  stops.push(...open);
  const lights = at + open.length * bookStep + 0.35;
  stops.push(lights + 2);

  return {
    length: lights + 2.35,
    stops,
    marks: [0, 1.4, lift + 0.8, fall + 0.7, shelf, lights + 0.7].map((m, i) => ({ section: SECTIONS[i], t: m })),
    shelf: open,
    dark: [fall + 0.5, lights + 0.84],
    nightsFor,
    bookStep,
    at: { zoom: 0.35, lift, words: lift + 0.95, fall, night, quiet, green, flood, ebb, ads: adsAt, adsOut, shelf, books: at, lights },
  };
}

export const sectionAt = (s: Story, t: number): Section => s.marks.filter((m) => t >= m.t).at(-1)?.section ?? 'home';

/** Where the menu leads for a part of the page: its first finished moment. */
export const stopOf = (s: Story, section: Section): number => s.stops.find((t) => sectionAt(s, t) === section)!;

/** The next stop past `t`, or the one before it. Standing on a stop is not going to it. */
export const nextStop = (stops: number[], t: number, dir: 1 | -1): number | undefined =>
  dir > 0 ? stops.find((s) => s > t + 0.06) : stops.filter((s) => s < t - 0.06).at(-1);

/**
 * Where each night's window sits: the largest square that gives every night
 * one, inside `area` and never over `block`, the count in its top left corner.
 */
export function fitNights(
  n: number,
  area: { x: number; y: number; w: number; h: number },
  block: { right: number; bottom: number },
): { size: number; spots: [number, number][] } {
  const at = (s: number) => {
    const cols = Math.floor(area.w / s);
    const rows = Math.floor(area.h / s);
    const out: [number, number][] = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const x = area.x + (area.w - cols * s) + c * s;
        const y = area.y + (area.h - rows * s) + r * s;
        if (x >= block.right || y >= block.bottom) out.push([x, y]);
      }
    return out;
  };
  let s = Math.min(150, area.w, area.h);
  let spots = at(s);
  while (spots.length < n && s > 4) spots = at(--s);
  return { size: s * 0.86, spots: spots.slice(0, n) };
}

export type Night = '' | 'hopp' | 'fel' | 'mergad';

/** Enhet Studio's sajtdata.json says what each night was; anything else counts as an ordinary night. */
export function readNights(rutor: unknown): Night[] {
  if (!Array.isArray(rutor)) return [];
  return rutor.map((r) => (r === 'hopp' || r === 'fel' || r === 'mergad' ? r : ''));
}

export function nightCounts(nights: Night[]) {
  return {
    total: nights.length,
    failed: nights.filter((n) => n === 'fel').length,
    skipped: nights.filter((n) => n === 'hopp').length,
    merged: nights.filter((n) => n === 'mergad').length,
  };
}
