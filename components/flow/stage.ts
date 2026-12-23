import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { arrival } from '@/components/Turn';
import { apps } from '@/content/apps';
import { fitNights, MOTION, nextStop, nightCounts, sectionAt, SECTIONS, stopOf, story, type Night, type Section, type Story } from '@/lib/flow';
import s from './flow.module.css';

gsap.registerPlugin(Draggable, InertiaPlugin, ScrollTrigger, SplitText);
// A phone's toolbar changes the height as it hides; the story must not jump then.
ScrollTrigger.config({ ignoreMobileResize: true });

/** A place on the stage: the middle of the thing, and its width. */
type Spot = { x: number; y: number; s: number };

/** A flyer is drawn this wide and scaled to its spot. */
const FACE = 96;

/** Where the apps line up on Enhet Studio's phone, under its widgets: how far down, how far apart and how wide, as shares of the phone. */
const ROW = { y: 0.762, apart: 0.178, icon: 0.1533 };

/** How far into the story the reader was when they left for another page, 0 to 1. */
let kept: number | undefined;

const scrollMax = () => document.documentElement.scrollHeight - window.innerHeight;
const clamp = gsap.utils.clamp;

/**
 * Pins the home page's sections to one stage and lets the scroll play them as
 * one timeline, where a second is a screen of scroll. When things happen is
 * decided in lib/flow.ts; this decides where, and moves them. Returns the undo.
 */
export function playStory(root: HTMLElement, { nights, tall }: { nights: Night[]; tall: number[] }): () => void {
  const html = document.documentElement;
  html.classList.add('flow-js');
  (window as { __flow?: boolean }).__flow = true;

  const $ = (name: string) => root.querySelector<HTMLElement>(`.${s[name]}`)!;
  const $$ = (name: string, inside = '') => [...root.querySelectorAll<HTMLElement>(`.${s[name]} ${inside}`)];
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const gone = new AbortController();
  const on = { signal: gone.signal };

  let ctx: gsap.Context | undefined;
  let tl: gsap.core.Timeline | undefined;
  let plan: Story;
  let drags: Draggable[] = [];
  let run: gsap.core.Tween | undefined;
  let W = 0;
  let H = 0;
  const lit = { nights: 0 };
  const tilt = { on: 1, x: 0, y: 0, to: null as null | ((x: number, y: number) => void) };

  const lean = () => {
    const max = still.matches ? 0 : MOTION.TILT_MAX_DEG * tilt.on;
    tilt.to?.(-tilt.y * max, tilt.x * max);
  };
  const home = (book: HTMLElement) =>
    gsap.to(book, { x: 0, y: 0, rotation: 0, duration: still.matches ? 0 : MOTION.THROW_BACK_S, ease: 'elastic.out(1,.6)' });

  /** What follows the story without being moved by it: the menu, the count, and what can be pressed. */
  const ui = () => {
    if (!tl) return;
    const t = tl.time();
    const section = sectionAt(plan, t);
    const dark = t > plan.dark[0] && t < plan.dark[1];
    for (const b of $$('list', '[data-part]')) b.ariaCurrent = b.dataset.part === section ? 'location' : null;
    $('where').textContent = `${String(SECTIONS.indexOf(section) + 1).padStart(2, '0')} · ${section}`;
    $('count').textContent = String(Math.floor(lit.nights + 0.001));
    root.toggleAttribute('data-dark', dark);
    $('shelf').toggleAttribute('data-away', !dark || t < plan.at.shelf);
    $('light').toggleAttribute('data-on', t >= plan.dark[1]);
  };

  const build = (keep: number) => {
    drags.forEach((d) => d.kill());
    if (tl) gsap.killTweensOf(tl);
    ctx?.revert();
    root.removeAttribute('data-ready');
    lit.nights = 0;
    tilt.on = 1;
    W = window.innerWidth;
    H = $('ruler').offsetHeight;
    const LH = $('stage').offsetHeight;
    const phone = W <= 700;
    const mid = (e: Element): Spot => {
      const r = e.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width };
    };

    ctx = gsap.context(() => {
      /* ---- Measure everything before anything moves ---- */
      const split = { type: 'words', aria: 'none' } as const;
      const aboutWords = SplitText.create($$('about', `.${s.fill}`), { ...split, ignore: `.${s.slot}` }).words;
      const hiWords = [...SplitText.create($$('light', `.${s.fill}`), { ...split, ignore: `.${s.pill}` }).words, ...$$('pill')];
      const peak = root.querySelector<HTMLElement>(`.${s.peak}`);
      const peakWords = peak ? SplitText.create(peak.firstElementChild!, { ...split, mask: 'words' }).words : [];

      const floorY = Math.round(H * (phone ? 0.815 : 0.84));
      gsap.set($('floor'), { top: floorY });

      const cells = $$('cell');
      const head = $('head').getBoundingClientRect();
      const wall = { x: W * 0.06, y: H * 0.07, w: W * 0.88, h: floorY - 76 - H * 0.07 };
      const { size, spots } = fitNights(cells.length, wall, phone ? { right: W, bottom: head.bottom + 14 } : { right: head.right + 20, bottom: head.bottom + 20 });
      $('cells').toggleAttribute('data-small', size < 21);
      cells.forEach((c, i) => gsap.set(c, spots[i] ? { left: spots[i][0], top: spots[i][1], width: size, height: size } : { display: 'none' }));

      const last = nights.lastIndexOf('mergad');
      const green = last < 0 ? null : mid(cells[last]);

      const screen = $('screen');
      const scr = mid(screen);
      const lap = $('laptop').getBoundingClientRect();
      const zoom = Math.max(W / scr.s, LH / screen.offsetHeight) * 1.02;
      const handset = $('handset').getBoundingClientRect();

      const flyers = $$('flyer');
      const inText = $$('slot').map(mid);
      const inRow = $$('gather', 'b').map(mid);

      const slots = $$('slotted');
      const books = $$('book');
      const n = books.length;
      const gap = phone ? 5 : 8;
      // On a phone held sideways the books stand beside the card, not under it.
      const beside = !phone && H < 480;
      if (beside) gsap.set($$('card'), { width: W * 0.4 });
      // Where there is width for it, what the open book is about stands on the floor to the right of the books.
      const picH = Math.min(floorY - H * 0.07, 720);
      const picW = (picH * 695) / 1458;
      const besidePic = W * 0.84 - picW - 56;
      const shown = !beside && W >= 900 && besidePic >= 440;
      const row = beside ? { x: W * 0.52, w: W * 0.42 } : shown ? { x: W * 0.08, w: besidePic } : { x: W * 0.07, w: W * 0.86 };
      if (shown) gsap.set($$('card'), { width: Math.min(620, besidePic) });
      const pics = $$('pic');
      $('pics').toggleAttribute('data-shown', shown);
      gsap.set($('pics'), { height: floorY });
      gsap.set(pics, { left: W * 0.92 - picW, top: floorY - picH, width: picW, height: picH });
      const bookW = n ? Math.min(phone ? 46 : 84, (row.w - gap * (n - 1)) / n) : 0;
      // Never so tall that a book covers the links on a card; the open one stands a little higher.
      const under = beside ? 0 : Math.max(0, ...$$('card').map((c) => c.getBoundingClientRect().bottom));
      const bookH = Math.max(60, Math.min(H * 0.33, 330, (floorY - under - 28) / Math.max(1, ...tall)));
      const shelfX = shown ? row.x : row.x + (row.w - (n * bookW + gap * (n - 1))) / 2;
      slots.forEach((e, i) => gsap.set(e, { left: shelfX + i * (bookW + gap), width: bookW, height: bookH * tall[i], top: floorY - bookH * tall[i] }));
      gsap.set($$('stamp'), { width: bookW * 0.64, height: bookW * 0.64, left: bookW * 0.18, bottom: bookW * 0.18, fontSize: bookW * 0.34 });
      gsap.set($$('spine'), { fontSize: Math.min(phone ? 15 : 20, bookW * 0.36), display: bookW < 20 ? 'none' : 'flex' });
      gsap.set($('books'), { height: floorY });
      const hint = $$('hint');
      gsap.set(hint, { top: floorY + 16, ...(shown && { left: shelfX, right: 'auto', width: n * bookW + gap * (n - 1) }) });
      const note = $('note');
      gsap.set(note, { top: floorY + 16 });
      const stamps = apps.map((a) => root.querySelector<HTMLElement>(`[data-app="${a.slug}"]`));
      const inBook = stamps.map((e) => e && mid(e));

      const ads = $$('ads', 'img') as HTMLImageElement[];
      const sizes = ads.map((e) => [Number(e.getAttribute('width')), Number(e.getAttribute('height'))]);
      const [widest, highest] = [Math.max(1, ...sizes.map((d) => d[0])), Math.max(1, ...sizes.map((d) => d[1]))];
      const onFloor = phone ? 42 : 58;
      const adFloor = floorY - onFloor - 18;
      const adScale = Math.min(Math.min(highest, adFloor - H * (phone ? 0.05 : 0.1)) / highest, (W * 0.84) / widest);
      const adsW = sizes.reduce((sum, d) => sum + d[0] * adScale, 0) + 24 * (ads.length - 1);
      const adsInRow = adsW < W * 0.94;

      plan = story({ books: n, nights: nights.length, merged: nightCounts(nights).merged, ads: ads.length, adsInRow });
      const { at } = plan;

      /* ---- The books can be pulled out and thrown. Made while they stand in place: Draggable measures its bounds. ---- */
      const mouse = window.matchMedia('(pointer: fine)').matches;
      drags = books.flatMap((book, i) =>
        Draggable.create(book, {
          type: mouse ? 'x,y' : 'x',
          inertia: !still.matches,
          bounds: $('books'),
          edgeResistance: 0.7,
          zIndexBoost: true,
          minimumMovement: 6,
          onDragStart: () => gsap.killTweensOf(book),
          onDrag(this: Draggable) {
            gsap.set(book, { rotation: clamp(-16, 16, this.deltaX * 1.4) });
          },
          onDragEnd(this: Draggable) {
            if (!this.tween) home(book);
          },
          onThrowComplete: () => home(book),
          onClick: () => play(plan.shelf[i]),
        }),
      );

      /* ---- Where everything waits ---- */
      const half = FACE / 2;
      const lifts = apps.map(({ on: [x, y, w] }): Spot => ({ x: handset.left + x * handset.width, y: handset.top + y * handset.height, s: w * handset.width }));
      flyers.forEach((f, i) => gsap.set(f, { x: lifts[i].x - half, y: lifts[i].y - half, scale: lifts[i].s / FACE, autoAlpha: 0 }));
      // The film's buttons, in its lower left corner.
      gsap.set($('controls'), { x: scr.x - scr.s / 2 + 4, y: scr.y + screen.offsetHeight / 2 - 48 });
      gsap.set($('laptop'), { transformOrigin: `${scr.x - lap.left}px ${scr.y - lap.top}px` });
      gsap.set($('label'), { opacity: 0 });
      gsap.set($('dark'), { y: LH });
      gsap.set($('light'), { clipPath: 'circle(0px at 50% 26px)' });
      gsap.set([...aboutWords, ...hiWords], { opacity: 0.16 });
      gsap.set($$('cell', 'i'), { scale: 0.5 });
      gsap.set($('flood'), { scale: 0 });
      if (peak) gsap.set(peak, { opacity: 0 });
      gsap.set(peakWords, { yPercent: 130 });
      const cards = $$('card');
      gsap.set([$('lamp'), $('bulb'), $('about'), $('more'), note, ...hint], { opacity: 0 });
      gsap.set(cards, { opacity: 0, y: 18, pointerEvents: 'none' });
      gsap.set(slots, { y: bookH + 40 });
      gsap.set(pics, { y: picH + 40 });

      /* ---- The story ---- */
      const line = (tl = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: ui }));
      const where = new Map<HTMLElement, Spot>();
      const each = MOTION.FLY_STAGGER;
      /** One jump: across at an even pace, up and then down, so the path is an arc. */
      const hop = (f: HTMLElement, to: Spot, t: number, d: number) => {
        const top = Math.max(70, Math.min(where.get(f)!.y, to.y) - MOTION.FLY_ARC * H);
        line
          .to(f, { x: to.x - half, scale: to.s / FACE, duration: d, ease: 'sine.inOut' }, t)
          .to(f, { y: top - half, duration: d * 0.45, ease: 'sine.out' }, t)
          .to(f, { y: to.y - half, duration: d * 0.55, ease: 'sine.in' }, t + d * 0.45);
        where.set(f, to);
      };

      // 01 home, into the screen.
      line
        .to($('heroText'), { opacity: 0, y: -40, duration: 0.35 }, at.zoom - 0.05)
        .set($('heroText'), { pointerEvents: 'none' }, at.zoom + 0.2)
        .to(tilt, { on: 0, duration: 0.9, onUpdate: lean }, at.zoom)
        .to($('laptop'), { x: W / 2 - scr.x, y: LH / 2 - scr.y, scale: zoom, duration: 1.35, ease: 'power2.inOut' }, at.zoom)
        // Its buttons follow to the corner of the window; on a phone that is above the menu.
        .to($('controls'), { x: 8, y: H - (W <= 600 ? 134 : 56), duration: 1.35, ease: 'power2.inOut' }, at.zoom)
        // The film plays all the way in, and gives way to the label only as part 02 begins. Out of sight it stops by itself (Film.tsx).
        .to($('label'), { opacity: 1, duration: 0.25 }, plan.marks[1].t)
        .from([$('pitch'), $('handset')], { opacity: 0, duration: 0.2 }, plan.marks[1].t + 0.15)
        .from([$('pitch'), $('handset')], { y: H * 0.12, duration: 0.4, ease: 'power2.out' }, plan.marks[1].t + 0.15)
        .set($('hero'), { y: LH * 1.12 }, plan.marks[1].t + 0.35);
      if ($('visit')) line.set($('visit'), { pointerEvents: 'auto' }, plan.marks[1].t + 0.35);

      // 02 enhet studio: the icons let go and line up, the phone sinks, the apps are left hanging.
      flyers.forEach((f, i) => {
        const to: Spot = {
          x: handset.left + (0.5 + (i - (flyers.length - 1) / 2) * ROW.apart) * handset.width,
          y: handset.top + ROW.y * handset.height,
          s: ROW.icon * handset.width,
        };
        const t = at.lift + i * each * 0.4;
        line.set(f, { autoAlpha: 1 }, t).to(f, { x: to.x - half, y: to.y - half, scale: to.s / FACE, duration: 0.3, ease: 'back.out(2)' }, t);
        where.set(f, to);
      });
      line
        .set($('about'), { opacity: 1 }, at.lift)
        .set($$('hole'), { opacity: 1 }, at.lift)
        .to($('label'), { y: LH * 1.12, duration: 0.8, ease: 'power2.in' }, at.lift + 0.35);

      // 03 about me: the apps land and the words are written around them.
      flyers.forEach((f, i) => hop(f, inText[i], at.words - 0.1 + i * each, 0.8));
      line.to(aboutWords, { opacity: 1, duration: 0.25, stagger: { amount: 1.35 } }, at.words);

      // The words fall, the night rises, and the apps drop last and bounce on its floor.
      const random = gsap.utils.random;
      line
        .to(aboutWords, { y: () => LH * random(0.8, 1.2), rotation: () => random(-70, 70), duration: 0.8, ease: 'power2.in', stagger: { amount: 0.3, from: 'random' } }, at.fall)
        .to($('dark'), { y: 0, duration: 0.85, ease: 'power2.inOut' }, at.fall + 0.25);
      flyers.forEach((f, i) => {
        const to = { x: W / 2 + (i - (flyers.length - 1) / 2) * (onFloor + 14), y: floorY - onFloor / 2, s: onFloor };
        const t = at.fall + 0.65 + i * 0.05;
        line
          .to(f, { x: to.x - half, scale: to.s / FACE, rotation: i % 2 ? 360 : -360, duration: 0.9, ease: 'sine.out' }, t)
          .to(f, { y: to.y - half, duration: 0.9, ease: 'bounce.out' }, t);
        where.set(f, to);
      });

      // 04 the machine: the windows light, night by night.
      const windows = $$('cell', 'i');
      const others = windows.filter((_, i) => i !== last);
      const total = nights.length;
      if (total)
        line
          .to(others, { opacity: 1, scale: 1, duration: 0.12, ease: 'back.out(1.8)', stagger: others.length > 1 ? { amount: plan.nightsFor } : 0 }, at.night)
          .to(lit, { nights: last < 0 ? total : total - 1, duration: plan.nightsFor + 0.1 }, at.night);
      if (at.green !== null && green && peak) {
        // Quiet, then the one green night, which floods the screen.
        const reach = (2 * Math.hypot(Math.max(green.x, W - green.x), Math.max(green.y, LH - green.y))) / 100;
        gsap.set($('flood'), { x: green.x - 50, y: green.y - 50 });
        line
          .to(others, { opacity: 0.16, duration: 0.35 }, at.quiet)
          .to($('facts'), { opacity: 0.3, duration: 0.35 }, at.quiet)
          .to(windows[last], { opacity: 1, scale: 1.12, duration: 0.3, ease: 'back.out(3)' }, at.green)
          .to(lit, { nights: total, duration: 0.1 }, at.green)
          .to($('flood'), { scale: reach, duration: 0.75, ease: 'power2.in' }, at.flood)
          .set(peak, { opacity: 1 }, at.flood + 0.6)
          .to(peakWords, { yPercent: 0, duration: 0.35, ease: 'power3.out', stagger: 0.06 }, at.flood + 0.65)
          .set($('head'), { opacity: 0 }, at.flood + 0.76)
          .set(others, { opacity: 0.07 }, at.flood + 0.76)
          .to(peakWords, { yPercent: -130, duration: 0.25, ease: 'power2.in', stagger: 0.02 }, at.ebb)
          .set(peak, { opacity: 0 }, at.ebb + 0.4)
          .to($('flood'), { scale: 0, duration: 0.65, ease: 'power2.inOut' }, at.ebb + 0.2)
          .to(windows[last], { scale: 1, opacity: 0.5, duration: 0.3 }, at.ebb + 0.6);
        flyers.forEach((f, i) => {
          const y = where.get(f)!.y - half;
          const t = at.flood + 0.8 + i * 0.06;
          line.to(f, { y: y - H * 0.07, duration: 0.16, ease: 'sine.out' }, t).to(f, { y, duration: 0.3, ease: 'bounce.out' }, t + 0.16);
        });
      } else line.to($('head'), { opacity: 0, duration: 0.3 }, at.quiet).to(windows, { opacity: 0.07, duration: 0.3 }, at.quiet);

      // The ads: side by side where they fit, otherwise dealt one at a time.
      let adX = (W - adsW) / 2;
      ads.forEach((e, i) => {
        const [w, h] = sizes[i].map((d) => d * adScale);
        const top = adsInRow ? adFloor - h : adFloor - (highest * adScale + h) / 2;
        gsap.set(e, { width: w, height: h, left: adsInRow ? adX : (W - w) / 2, top, y: LH, rotation: [-16, 12, 18][i % 3] });
        adX += w + 24;
        if (adsInRow) return;
        const t = at.ads + i * 1.1;
        line.to(e, { y: 0, rotation: [-1.5, 1.2, -0.6][i % 3], duration: 0.55, ease: 'power3.out' }, t);
        if (i) line.to(ads[i - 1], { scale: 0.94, opacity: 0, duration: 0.3 }, t + 0.3);
      });
      if (adsInRow && ads.length) line.to(ads, { y: 0, rotation: (i) => [-1.5, 0.8, 1.6][i % 3], duration: 0.8, ease: 'back.out(1.1)', stagger: 0.22 }, at.ads);
      if (ads.length) line.to(ads, { y: -LH * 0.95, rotation: (i) => [-10, 6, 12][i % 3], duration: 0.6, ease: 'power2.in', stagger: 0.08 }, at.adsOut);

      // 05 the shelf: the books rise behind it and each app jumps into its spine.
      line.to(cells, { opacity: 0, duration: 0.3 }, at.shelf).to([$('lamp'), $('bulb')], { opacity: 1, duration: 0.4 }, at.shelf);
      if (n) line.to(slots, { y: 0, duration: 0.5, ease: 'back.out(1.2)', stagger: { amount: 0.3 } }, at.shelf + 0.1);
      flyers.forEach((f, i) => {
        const to = inBook[i];
        if (!to) return void line.to(f, { y: floorY + 60, autoAlpha: 0, duration: 0.3 }, at.shelf);
        const t = at.shelf + 0.25 + i * each * 0.6;
        hop(f, to, t, 0.65);
        line.set(f, { autoAlpha: 0 }, t + 0.65).set(stamps[i], { opacity: 1 }, t + 0.65);
      });
      const step = plan.bookStep;
      cards.forEach((card, i) => {
        const t = at.books + i * step;
        if (i) line.to(cards[i - 1], { opacity: 0, y: -14, duration: step * 0.16 }, t).set(cards[i - 1], { pointerEvents: 'none' }, t).to(slots[i - 1], { y: 0, duration: step * 0.3 }, t);
        const open = t + (i ? step * 0.16 : 0);
        line.to(card, { opacity: 1, y: 0, duration: step * 0.22, ease: 'power2.out' }, open).set(card, { pointerEvents: 'auto' }, open);
        if (n && shown) {
          // One sinks behind the floor as the next comes up.
          if (i) line.to(pics[i - 1], { y: picH + 40, duration: step * 0.24, ease: 'power2.in' }, t - step * 0.06);
          line.to(pics[i], { y: 0, duration: step * 0.38, ease: 'back.out(1.05)' }, t + (i ? step * 0.12 : 0));
          line.to(note, { opacity: pics[i].querySelector('img') ? 1 : 0, duration: step * 0.2 }, t + step * 0.12);
        }
        if (n) line.to(slots[i], { y: phone ? -16 : -24, duration: step * 0.3, ease: 'back.out(2)' }, t);
      });
      if (n) line.to(hint, { opacity: 1, duration: 0.2 }, plan.shelf[0] - step * 0.3).to(slots[n - 1], { y: 0, duration: 0.12 }, at.lights - 0.15);

      // 06 say hi: the lamp turns to daylight and the apps gather.
      flyers.forEach((f, i) => {
        line.set(f, { autoAlpha: 1, rotation: 0 }, at.lights);
        if (stamps[i]) line.set(stamps[i], { opacity: 0 }, at.lights);
        hop(f, inRow[i], at.lights + 0.1 + i * each * 0.6, 0.85);
      });
      line
        .to($('light'), { clipPath: `circle(${Math.ceil(Math.hypot(W / 2, LH))}px at 50% 26px)`, duration: 0.9, ease: 'power2.in' }, at.lights)
        .to(hiWords, { opacity: 1, duration: 0.2, stagger: { amount: 0.8 } }, at.lights + 0.85)
        .to($('more'), { opacity: 1, duration: 0.25 }, at.lights + 1.7)
        .to({}, { duration: 0.01 }, plan.length - 0.01);

      /* ---- The scroll plays it ---- */
      const turn = gsap.quickTo($('tilt'), 'rotationX', { duration: 0.6, ease: 'power3' });
      const lift = gsap.quickTo($('tilt'), 'rotationY', { duration: 0.6, ease: 'power3' });
      tilt.to = (x, y) => {
        turn(x);
        lift(y);
      };
      $('scroll').style.height = `${plan.length * H + LH}px`;
      // Not ScrollTrigger's own scrub: on a slow machine in Safari it could start over from the first frame. This always sets out from where the story stands.
      const follow = (self: ScrollTrigger) => gsap.to(line, { totalProgress: self.progress, duration: MOTION.SCRUB_SMOOTH_S, ease: 'expo', overwrite: true });
      ScrollTrigger.create({ start: 0, end: 'max', ...(still.matches ? { onUpdate: cut, onRefresh: cut } : { onUpdate: follow }) });
    }, root);

    root.setAttribute('data-ready', '');
    shown = -1;
    window.scrollTo({ top: keep * scrollMax(), behavior: 'instant' });
    ScrollTrigger.refresh();
    ScrollTrigger.update();
    // Stand where the reader is at once, rather than playing up to it.
    if (!still.matches) {
      gsap.killTweensOf(tl!);
      tl!.totalProgress(keep);
    }
    ui();
  };

  /* With reduced motion nothing moves: the story cross-fades from one finished part to the next. */
  let shown = -1;
  const cut = (self: ScrollTrigger) => {
    const t = self.progress * plan.length;
    const i = Math.max(0, plan.stops.filter((x) => x <= t + 0.3).length - 1);
    if (i === shown) return;
    const go = () => void tl?.time(plan.stops[shown]);
    const first = shown < 0;
    shown = i;
    if (first) return go();
    gsap.to($('stage'), {
      opacity: 0,
      duration: 0.12,
      overwrite: true,
      onComplete: () => {
        go();
        gsap.to($('stage'), { opacity: 1, duration: 0.16 });
      },
    });
  };

  /** The arrows play the story to the next stop, at the same pace every time. */
  const play = (t: number) => {
    run?.kill();
    const y = (t / plan.length) * scrollMax();
    if (still.matches) return window.scrollTo({ top: y, behavior: 'instant' });
    const at = { y: window.scrollY };
    const duration = clamp(0.5, 6, (Math.abs(y - at.y) / H) * MOTION.NEXT_S_PER_SCREEN);
    run = gsap.to(at, { y, duration, ease: 'sine.inOut', data: t, onUpdate: () => window.scrollTo({ top: at.y, behavior: 'instant' }) });
  };
  const jump = (dir: 1 | -1) => {
    if (!tl) return;
    const now = run?.isActive() ? (run.data as number) : (window.scrollY / scrollMax()) * plan.length;
    const to = nextStop(plan.stops, now, dir);
    if (to !== undefined) play(to);
  };

  /** The list leads straight there: through the dark for a moment, never past everything in between. */
  const leap = (t: number) => {
    if (!tl) return;
    run?.kill();
    const go = () => {
      window.scrollTo({ top: (t / plan.length) * scrollMax(), behavior: 'instant' });
      ScrollTrigger.update();
      if (still.matches) return;
      gsap.killTweensOf(tl!);
      tl!.time(t);
      ui();
    };
    if (still.matches) return go();
    gsap.to($('stage'), {
      opacity: 0,
      duration: 0.16,
      overwrite: true,
      onComplete: () => {
        go();
        gsap.to($('stage'), { opacity: 1, duration: 0.3 });
      },
    });
  };
  for (const b of root.querySelectorAll<HTMLElement>('[data-part]'))
    b.addEventListener('click', (e) => {
      if (!tl) return;
      e.preventDefault();
      $('list').hidePopover();
      leap(stopOf(plan, b.dataset.part as Section));
    }, on);

  root.querySelector('[data-prev]')!.addEventListener('click', () => jump(-1), on);
  root.querySelector('[data-next]')!.addEventListener('click', () => jump(1), on);
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') jump(1);
    else if (e.key === 'ArrowLeft') jump(-1);
    // The reader scrolls by key: let go, as for the wheel. Space on a button presses it instead.
    else if (/^(Page|Home|End|Arrow)/.test(e.key) || (e.key === ' ' && !(e.target as Element).closest?.('button'))) run?.kill();
  }, on);
  for (const type of ['wheel', 'touchstart'] as const)
    window.addEventListener(type, (e) => {
      if (!(e.target as Element).closest?.(`.${s.menu}`)) run?.kill();
    }, { passive: true, ...on });
  // Tab reaches links in parts that are not showing; the story goes to where they are.
  $('stage').addEventListener('focusin', (e) => {
    if (!tl) return;
    const link = e.target as Element;
    const card = $$('card').findIndex((c) => c.contains(link));
    const to = card >= 0 ? plan.shelf[card] : $('light').contains(link) ? plan.stops.at(-1)! : $('hero').contains(link) ? 0 : $('label').contains(link) ? plan.stops[1] : null;
    const now = (window.scrollY / scrollMax()) * plan.length;
    // The film's buttons go with it into the screen.
    if ($('controls').contains(link) && now < plan.marks[1].t) return;
    if (to === null || Math.abs(now - to) < (card >= 0 ? plan.bookStep * 0.4 : 0.5)) return;
    run?.kill();
    window.scrollTo({ top: (to / plan.length) * scrollMax(), behavior: 'instant' });
  }, on);

  // The computer leans toward the pointer, or with the phone.
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    tilt.x = (e.clientX / window.innerWidth - 0.5) * 2;
    tilt.y = (e.clientY / window.innerHeight - 0.5) * 2;
    lean();
  }, on);
  const watchPhone = () =>
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || e.beta == null) return;
      tilt.x = clamp(-1, 1, e.gamma / 30);
      tilt.y = clamp(-1, 1, (e.beta - 45) / 30);
      lean();
    }, on);
  // iPhones only send the lean after the visitor allows it, which needs a tap.
  type Ask = { requestPermission?: () => Promise<string> };
  const ask = typeof DeviceOrientationEvent === 'undefined' ? undefined : (DeviceOrientationEvent as unknown as Ask).requestPermission;
  if (ask) window.addEventListener('click', () => void ask.call(DeviceOrientationEvent).then((r) => r === 'granted' && watchPhone()).catch(() => {}), { once: true, ...on });
  else watchPhone();

  let wait = 0;
  const again = () => build(tl ? window.scrollY / scrollMax() : 0);
  window.addEventListener('resize', () => {
    // The ruler is the small viewport: a phone's toolbar coming and going does not change it.
    if (window.innerWidth === W && $('ruler').offsetHeight === H) return;
    clearTimeout(wait);
    wait = window.setTimeout(again, 150);
  }, on);
  still.addEventListener('change', again, on);

  const start = () => {
    const back = kept !== undefined;
    build(kept ?? (arrival('/') ? 0 : window.scrollY / scrollMax()));
    // The link to the shelf, opened in a tab of its own.
    if (!back && window.location.hash === '#shelf') leap(stopOf(plan, SECTIONS[4]));
  };
  // The words are measured, so their fonts must be there. On a visit from another page they are.
  if (document.fonts.status === 'loaded') start();
  else void document.fonts.ready.then(() => !gone.signal.aborted && start());

  return () => {
    if (tl) kept = window.scrollY / scrollMax();
    gone.abort();
    clearTimeout(wait);
    run?.kill();
    drags.forEach((d) => d.kill());
    if (tl) gsap.killTweensOf(tl);
    gsap.killTweensOf($('stage'));
    ctx?.revert();
    root.removeAttribute('data-ready');
    html.classList.remove('flow-js');
    (window as { __flow?: boolean }).__flow = false;
  };
}
