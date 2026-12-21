/**
 * The scroll maths of the home page (components/flow/Flow.tsx), kept pure so
 * `npm run check` can pin it. Lengths are in viewport heights; `t` is how far
 * into a part the reader is, 0 to 1.
 */

export type PartId =
  | 'hero'
  | 'zoom'
  | 'enhet'
  | 'toAbout'
  | 'about'
  | 'toNight'
  | 'night'
  | 'ads'
  | 'toBooks'
  | 'books'
  | 'lights'
  | 'hi';

/** What the menu calls each stretch of the page. */
export const SECTIONS = ['home', 'enhet studio', 'about me', 'the machine', "things i've built", 'say hi'] as const;
export type Section = (typeof SECTIONS)[number];

export type Part = { id: PartId; len: number; section: Section };

/** Tuned by eye in the approved sketch (scratch/flode.html, "Kopiera värden"). */
export const MOTION = {
  TILT_MAX_DEG: 8,
  TILT_STIFFNESS: 0.08,
  TILT_DAMPING: 0.78,
  ZOOM_EASE_POWER: 2.2,
  FILL_SOFTNESS_WORDS: 3,
} as const;

/** Screens the last book stays open before say hi begins. */
export const SHELF_HOLD = 0.5;

const shelfLength = (books: number) => 0.5 * Math.max(1, Math.min(books, 12)) + SHELF_HOLD;

/**
 * The parts in order. The shelf gets half a screen per book, between one and
 * twelve books' worth, and a hold on the last. About me and the ads are long
 * enough to read before the next part comes (Samuel 2026-12-21).
 */
export function parts(books: number): Part[] {
  const shelf = shelfLength(books);
  return [
    { id: 'hero', len: 0.6, section: 'home' },
    { id: 'zoom', len: 1.2, section: 'home' },
    { id: 'enhet', len: 0.8, section: 'enhet studio' },
    { id: 'toAbout', len: 0.4, section: 'about me' },
    { id: 'about', len: 2.2, section: 'about me' },
    { id: 'toNight', len: 0.8, section: 'the machine' },
    { id: 'night', len: 1.6, section: 'the machine' },
    { id: 'ads', len: 2.2, section: 'the machine' },
    { id: 'toBooks', len: 0.6, section: "things i've built" },
    { id: 'books', len: shelf, section: "things i've built" },
    { id: 'lights', len: 0.8, section: 'say hi' },
    { id: 'hi', len: 1.2, section: 'say hi' },
  ];
}

export const totalLength = (ps: Part[]) => ps.reduce((a, p) => a + p.len, 0);

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Which part `u` viewport heights of scroll falls in, and how far into it. Past the end stays on the last part. */
export function partAt(ps: Part[], u: number): { index: number; id: PartId; t: number; section: Section } {
  let start = 0;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    if (u < start + p.len || i === ps.length - 1) {
      return { index: i, id: p.id, t: clamp01((u - start) / p.len), section: p.section };
    }
    start += p.len;
  }
  throw new Error('parts() is never empty');
}

/** Where a section starts, in viewport heights. */
export function sectionStart(ps: Part[], section: Section): number {
  let start = 0;
  for (const p of ps) {
    if (p.section === section) return start;
    start += p.len;
  }
  return 0;
}

/** Where a part starts, in viewport heights. */
export function partStart(ps: Part[], id: PartId): number {
  let start = 0;
  for (const p of ps) {
    if (p.id === id) return start;
    start += p.len;
  }
  return 0;
}

/** How far into its part (0 to 1) each thing is finished: about's words filled, the nights counted, say hi filled. */
export const DONE_AT = { about: 0.6, night: 0.6, hi: 0.72 } as const;

/**
 * Where the menu lands for a section, in viewport heights: where it is
 * finished, so a cut never shows pale words or an empty count.
 */
export function landingAt(ps: Part[], section: Section): number {
  const at = (id: PartId, t: number) => partStart(ps, id) + t * ps.find((p) => p.id === id)!.len;
  switch (section) {
    case 'home':
      return 0;
    case 'enhet studio':
      return at('enhet', 0.5);
    case 'about me':
      return at('about', DONE_AT.about + 0.05);
    case 'the machine':
      return at('night', DONE_AT.night + 0.05);
    case "things i've built":
      return at('books', 0.01);
    case 'say hi':
      return at('hi', DONE_AT.hi + 0.05);
  }
}

/** The ads part (0 to 1): all ads are in by ADS_IN, the first is held until ADS_HOLD_UNTIL, the last from ADS_LAST. */
export const ADS_IN = 0.2;
export const ADS_HOLD_UNTIL = 0.35;
const ADS_LAST = 0.9;

/**
 * Which ad is centred, as a position from 0 to n-1, where they do not fit side
 * by side (a phone): each ad is held for the first half of its stretch, then
 * slides to the next, so an ad is never left half cut while you scroll.
 */
export function adPosition(t: number, n: number): number {
  if (n <= 1) return 0;
  const p = clamp01((t - ADS_IN) / (ADS_LAST - ADS_IN)) * (n - 1);
  const i = Math.min(n - 2, Math.floor(p));
  return i + ease(clamp01((p - i - 0.5) / 0.5));
}

/** Where the menu stops, in viewport heights: once per section, and once more for the ads. */
export function stops(ps: Part[]): number[] {
  const ads = partStart(ps, 'ads') + 0.28 * ps.find((p) => p.id === 'ads')!.len;
  return SECTIONS.flatMap((s) => (s === 'the machine' ? [landingAt(ps, s), ads] : [landingAt(ps, s)]));
}

/** Ease in and out, steeper as `power` grows. */
export function ease(t: number, power: number = MOTION.ZOOM_EASE_POWER): number {
  const x = clamp01(t);
  return x < 0.5 ? Math.pow(2 * x, power) / 2 : 1 - Math.pow(2 - 2 * x, power) / 2;
}

/** How lit word `i` of `n` is when the paragraph is `t` filled: 0 is pale, 1 is ink. */
export function wordFill(i: number, n: number, t: number, soft: number = MOTION.FILL_SOFTNESS_WORDS): number {
  const s = soft + 1;
  return clamp01((clamp01(t) * (n + s) - i) / s);
}

/** Which book is open when the shelf is `t` scrolled; the last stays open through the hold. */
export function bookAt(t: number, n: number): number {
  if (n <= 0) return -1;
  const len = shelfLength(n);
  return Math.min(n - 1, Math.floor(clamp01((clamp01(t) * len) / (len - SHELF_HOLD)) * n));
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
