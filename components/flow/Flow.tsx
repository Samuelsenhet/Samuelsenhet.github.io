'use client';

import { useLayoutEffect, useRef } from 'react';
import {
  bookAt,
  adPosition,
  ADS_IN,
  clamp01,
  stops,
  DONE_AT,
  ease,
  MOTION,
  nightCounts,
  partAt,
  parts,
  partStart,
  SECTIONS,
  SHELF_HOLD,
  totalLength,
  wordFill,
  type Night,
} from '@/lib/flow';
import s from './flow.module.css';

/** How long the stage takes to fade out (and in again) when the menu cuts to a part. */
const CUT_MS = 180;

/** A run of words, or one thing that fills like a word: an italic, an app icon, a link. */
export type Token =
  | string
  | { em: string }
  | { icon: string; alt: string }
  | { letter: string; alt: string }
  | { link: string; href: string; pill?: boolean; em?: boolean };

/** One of Enhet Studio's ads, as a picture of the ad on its own page. */
export type FlowAd = { src: string; alt: string; width: number; height: number };

export type FlowBook = {
  slug: string;
  name: string;
  statusLabel: string;
  summary: string;
  color: string;
  link: { label: string; href: string } | null;
};

type Props = {
  handle: string;
  statement: string;
  about: Token[];
  hi: Token[];
  more: { label: string; href: string }[];
  enhet: { url: string; live: boolean; still: string };
  nights: Night[];
  ads: FlowAd[];
  books: FlowBook[];
};

function Fill({ tokens, id }: { tokens: Token[]; id: string }) {
  const out: React.ReactNode[] = [];
  tokens.forEach((t, k) => {
    if (typeof t === 'string') {
      t.split(/(\s+)/).forEach((w, j) => {
        if (!w) return;
        out.push(/^\s+$/.test(w) ? w : <span key={`${k}-${j}`} className={s.w}>{w}</span>);
      });
      return;
    }
    let inner: React.ReactNode;
    if ('em' in t && !('link' in t)) inner = <i>{t.em}</i>;
    else if ('icon' in t)
      // A static export with images.unoptimized: next/image would add nothing here.
      // eslint-disable-next-line @next/next/no-img-element
      inner = <img className={s.ico} src={t.icon} alt={t.alt} width={128} height={128} />;
    else if ('letter' in t)
      inner = (
        <span className={s.letter} role="img" aria-label={t.alt}>
          <small>{t.letter}</small>
        </span>
      );
    else
      inner = (
        <a href={t.href} className={t.pill ? s.pill : undefined}>
          {t.em ? <i>{t.link}</i> : t.link}
        </a>
      );
    out.push(
      <span key={k} className={s.w}>
        {inner}
      </span>,
    );
  });
  return (
    <p className={s.fill} id={id}>
      {out}
    </p>
  );
}

/**
 * The home page as one scene that turns into the next part as you scroll
 * (docs/superpowers/specs/2026-12-21-home-flow-design.md). The form is
 * borrowed from playwithvivian.com/portfolio; nothing else is.
 *
 * Without JavaScript the parts are plain sections, one after the other. With
 * it, `html.flow-js` (set before paint by the layout's script on '/', and here
 * on a client-side visit) pins a stage to the screen and one animation frame
 * loop sets what each layer shows from the scroll position.
 */
export function Flow({ handle, statement, about, hi, more, enhet, nights, ads, books }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const counts = nightCounts(nights);
  const ps = parts(books.length);

  // A layout effect, so a client-side visit pins the stage before it paints.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const html = document.documentElement;
    html.classList.add('flow-js');
    (window as { __flow?: boolean }).__flow = true;
    const q = <T extends HTMLElement>(sel: string) => el.querySelector<T>(sel)!;
    const stage = q('[data-stage]');
    const spacer = q('[data-spacer]');
    const laptop = q('[data-laptop]');
    const screen = q('[data-screen]');
    const heroText = q('[data-hero-text]');
    const hand = q('[data-hand]');
    const where = q('[data-where]');
    const count = q('[data-count]');
    const cells = [...el.querySelectorAll<HTMLElement>('[data-cell]')];
    const spines = [...el.querySelectorAll<HTMLElement>('[data-spine]')];
    const cardsEls = [...el.querySelectorAll<HTMLElement>('[data-card]')];
    const adRow = q('[data-ads]');
    const adEls = [...el.querySelectorAll<HTMLElement>('[data-ad]')];
    const layers = Object.fromEntries(
      ['hero', 'about', 'night', 'ads', 'books', 'hi'].map((k) => [k, q(`[data-layer="${k}"]`)]),
    ) as Record<string, HTMLElement>;
    const words = (id: string) => [...el.querySelectorAll<HTMLElement>(`#${id} .${s.w}`)];
    const aboutWords = words('flow-about');
    const hiWords = words('flow-hi');
    const iframe = el.querySelector<HTMLIFrameElement>('iframe');

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let screenBox = { cx: 0, cy: 0, w: 1, h: 1, ox: 0, oy: 0 };

    // One screen's height, the unit of every part. A phone's toolbar changes
    // innerHeight as it hides and shows; only a change of width re-reads it,
    // so the story does not jump mid-scroll.
    let vh = window.innerHeight;
    let width = window.innerWidth;
    const measure = () => {
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        vh = window.innerHeight;
      }
      spacer.style.height = `${(totalLength(ps) + 1) * vh}px`;
      const prev = laptop.style.transform;
      laptop.style.transform = 'none';
      const r = screen.getBoundingClientRect();
      const l = laptop.getBoundingClientRect();
      screenBox = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height, ox: r.left + r.width / 2 - l.left, oy: r.top + r.height / 2 - l.top };
      laptop.style.transform = prev;
      if (iframe) {
        const k = r.width / 1280;
        iframe.style.transform = `scale(${k})`;
        iframe.style.height = `${r.height / k}px`;
      }
    };

    const fill = (ws: HTMLElement[], t: number) => {
      ws.forEach((w, i) => {
        const x = reduced.matches ? (t > 0 ? 1 : 0) : wordFill(i, ws.length, t);
        w.style.opacity = String(0.16 + 0.84 * x);
      });
    };

    // The computer leans toward the pointer, or the phone's tilt, on a spring.
    let tx = 0, ty = 0, rx = 0, ry = 0, vx = 0, vy = 0;
    const onPointer = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onLeave = () => {
      tx = ty = 0;
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30));
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    };

    let openBook = -2;
    let raf = 0;
    // ponytail: the loop runs every frame while the page is open, for the spring; pause it when nothing moves if battery matters.
    // The machine's count and cells at `t`, 0 to 1.
    const drawNight = (t: number) => {
      count.textContent = String(Math.min(cells.length, Math.floor(cells.length * t * 1.2)));
      cells.forEach((c, i) => {
        const x = clamp01(t * cells.length * 1.2 - i);
        c.style.transform = `translateY(${-(1 - x) * 24}px)`;
        c.style.opacity = String(x);
      });
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const a = partAt(ps, window.scrollY / vh);
      const show: Record<string, number> = { hero: 0, about: 0, night: 0, ads: 0, books: 0, hi: 0 };
      let dark = false;
      let handOn = 0;
      let zoom = 0;
      const still = reduced.matches;

      const m = still ? 0 : MOTION.TILT_MAX_DEG;
      vx = (vx + (tx * m - ry) * MOTION.TILT_STIFFNESS) * MOTION.TILT_DAMPING;
      vy = (vy + (-ty * m - rx) * MOTION.TILT_STIFFNESS) * MOTION.TILT_DAMPING;
      ry += vx;
      rx += vy;

      hand.style.height = '1px';
      hand.dataset.tone = 'light';
      switch (a.id) {
        case 'hero':
          show.hero = 1;
          break;
        case 'zoom':
          show.hero = 1;
          zoom = still ? (a.t > 0.5 ? 1 : 0) : ease(a.t);
          break;
        case 'enhet':
          show.hero = 1;
          zoom = 1;
          break;
        case 'toAbout':
          // The screen goes before the words come, so they never print over it.
          show.hero = 1 - clamp01(a.t / 0.6);
          zoom = 1;
          show.about = clamp01((a.t - 0.4) / 0.6);
          fill(aboutWords, 0);
          break;
        case 'about':
          show.about = 1;
          fill(aboutWords, a.t / DONE_AT.about); // then held to be read
          break;
        case 'toNight': {
          // The words go and a line stays behind; it sinks and becomes the floor.
          show.about = 1 - clamp01(a.t * 5);
          fill(aboutWords, 1);
          dark = a.t > 0.35;
          hand.dataset.tone = dark ? 'night' : 'light';
          handOn = clamp01((a.t - 0.2) / 0.1); // after the words have gone, never through them
          hand.style.top = `${55 + 20 * ease(clamp01((a.t - 0.2) / 0.8))}vh`;
          hand.style.width = `${60 + 24 * a.t}vw`;
          show.night = clamp01((a.t - 0.7) / 0.3);
          drawNight(still ? 1 : 0);
          break;
        }
        case 'night': {
          dark = true;
          show.night = 1;
          handOn = 1;
          hand.dataset.tone = 'night';
          hand.style.top = '75vh';
          hand.style.width = '84vw';
          drawNight(still ? 1 : clamp01(a.t / DONE_AT.night));
          break;
        }
        case 'ads': {
          // The count steps back and the ads come up one by one onto the floor.
          // Where they do not fit side by side (a phone), one ad at a time is
          // centred: it is held, then slides to the next (adPosition).
          dark = true;
          show.night = 1 - 0.8 * clamp01(a.t / 0.15);
          drawNight(1);
          show.ads = clamp01(a.t / 0.1);
          handOn = 1;
          hand.dataset.tone = 'night';
          hand.style.top = '75vh';
          hand.style.width = '84vw';
          const oneAtATime = adRow.scrollWidth > stage.clientWidth * 0.96;
          const pos = oneAtATime ? adPosition(a.t, adEls.length) : 0;
          adEls.forEach((c, i) => {
            const x = still ? 1 : clamp01((a.t - 0.03 - i * 0.05) / (ADS_IN - 0.1));
            const off = oneAtATime ? Math.min(1, Math.abs(i - pos)) : 0;
            c.style.transform = `translateY(${(1 - x) * 40}px)`;
            c.style.opacity = String(x * (1 - 0.65 * off));
          });
          if (oneAtATime && adEls.length) {
            const centre = (i: number) => adEls[i].offsetLeft + adEls[i].offsetWidth / 2;
            const i0 = Math.floor(pos);
            const i1 = Math.min(i0 + 1, adEls.length - 1);
            const c = centre(i0) + (centre(i1) - centre(i0)) * (pos - i0);
            adRow.style.transform = `translateX(${stage.clientWidth / 2 - adRow.offsetLeft - c}px)`;
          } else adRow.style.transform = 'none';
          break;
        }
        case 'toBooks': {
          // The floor narrows to one point of light, which rises and becomes the lamp.
          dark = true;
          show.night = 0.2 * (1 - clamp01(a.t * 2.5));
          show.ads = 1 - clamp01(a.t * 2.5);
          handOn = 1;
          hand.dataset.tone = 'lamp';
          const w = 84 * (1 - ease(clamp01(a.t / 0.6)));
          hand.style.width = w < 1 ? '6px' : `${w}vw`;
          hand.style.height = w < 1 ? '6px' : '1px';
          hand.style.top = `${75 - 72 * ease(clamp01((a.t - 0.55) / 0.45))}vh`;
          show.books = clamp01((a.t - 0.75) / 0.25);
          break;
        }
        case 'books':
          dark = true;
          show.books = 1;
          // The point of light stays as the lamp's bulb.
          handOn = 1;
          hand.dataset.tone = 'lamp';
          hand.style.width = hand.style.height = '6px';
          hand.style.top = '3vh';
          break;
        case 'lights':
          show.books = 1 - clamp01(a.t * 2); // gone before the ground turns light
          dark = a.t <= 0.5;
          show.hi = clamp01((a.t - 0.5) * 2);
          fill(hiWords, 0);
          break;
        case 'hi':
          show.hi = 1;
          fill(hiWords, a.t / DONE_AT.hi); // full before the page ends
          break;
      }

      if (a.id === 'books' || a.id === 'toBooks' || a.id === 'lights') {
        const i = a.id === 'books' ? bookAt(a.t, books.length) : a.id === 'lights' ? books.length - 1 : 0;
        if (i !== openBook) {
          openBook = i;
          spines.forEach((b, k) => (b.dataset.open = String(k === i)));
          cardsEls.forEach((c, k) => (c.dataset.open = String(k === i)));
        }
      }

      const { cx, cy, w, h, ox, oy } = screenBox;
      const S = Math.max(window.innerWidth / w, vh / h) * 1.02;
      const sc = 1 + (S - 1) * zoom;
      laptop.style.transformOrigin = `${ox}px ${oy}px`;
      laptop.style.transform = `translate(${(window.innerWidth / 2 - cx) * zoom}px, ${(vh / 2 - cy) * zoom}px) scale(${sc}) rotateX(${rx * (1 - zoom)}deg) rotateY(${ry * (1 - zoom)}deg)`;
      heroText.style.opacity = String(1 - clamp01(zoom * 8)); // gone before the lid reaches it

      stage.dataset.dark = String(dark);
      hand.style.opacity = String(handOn);
      for (const k in layers) {
        layers[k].style.opacity = String(show[k]);
        layers[k].dataset.on = String(show[k] > 0.5);
      }
      const n = SECTIONS.indexOf(a.section) + 1;
      where.textContent = `${String(n).padStart(2, '0')} · ${a.section}`;
    };

    // The menu cuts to the next part: the stage fades out, the page jumps, the
    // stage fades in. Scrolling there smoothly would play every part in between
    // in half a second, which on a phone is a blur of the whole story.
    let cutTimer = 0;
    const jump = (d: number) => {
      if (cutTimer) return;
      // The next stop past where the reader is, or the one before: each lands where
      // its part is finished, not on the transition into it (lib/flow.ts stops).
      const u = window.scrollY / vh;
      const all = stops(ps);
      const to = d > 0 ? all.find((s) => s > u + 0.02) : [...all].reverse().find((s) => s < u - 0.02);
      if (to === undefined) return;
      const top = to * vh;
      if (reduced.matches) return window.scrollTo({ top, behavior: 'instant' });
      stage.style.opacity = '0';
      cutTimer = window.setTimeout(() => {
        window.scrollTo({ top, behavior: 'instant' });
        stage.style.opacity = '1';
        cutTimer = 0;
      }, CUT_MS);
    };
    // Tab can reach a link in a layer that is not showing; scroll the story to
    // where that layer is fully shown, so focus is never on something unseen.
    const books_ = ps.find((p) => p.id === 'books')!;
    const onFocus = (e: FocusEvent) => {
      const layer = (e.target as HTMLElement).closest<HTMLElement>('[data-layer]');
      if (!layer) return;
      const k = layer.dataset.layer;
      const card = (e.target as HTMLElement).closest<HTMLElement>('[data-card]');
      let u = 0;
      if (k === 'about') u = partStart(ps, 'about') + 0.99 * ps.find((p) => p.id === 'about')!.len;
      else if (k === 'night') u = partStart(ps, 'night') + 0.7 * ps.find((p) => p.id === 'night')!.len;
      else if (k === 'books') u = partStart(ps, 'books') + ((cardsEls.indexOf(card!) + 0.5) / Math.max(1, books.length)) * (books_.len - SHELF_HOLD);
      else if (k === 'hi') u = partStart(ps, 'hi') + 0.99 * ps.find((p) => p.id === 'hi')!.len;
      if (Math.abs(window.scrollY / vh - u) > 0.05 || layer.dataset.on !== 'true') window.scrollTo({ top: u * vh });
    };
    const prev = q<HTMLButtonElement>('[data-prev]');
    const next = q<HTMLButtonElement>('[data-next]');
    const onPrev = () => jump(-1);
    const onNext = () => jump(1);
    // On the shelf, the arrow keys take one book at a time.
    const onKey = (e: KeyboardEvent) => {
      const a = partAt(ps, window.scrollY / vh);
      if (a.id !== 'books' || !books.length) return;
      const step = ((books_.len - SHELF_HOLD) * vh) / books.length;
      if (e.key === 'ArrowRight') window.scrollBy({ top: step });
      else if (e.key === 'ArrowLeft') window.scrollBy({ top: -step });
      else return;
      e.preventDefault();
    };

    measure();
    // The statement's font can change how it wraps, which moves the computer.
    document.fonts?.ready.then(measure);
    raf = requestAnimationFrame(frame);
    stage.addEventListener('focusin', onFocus);
    window.addEventListener('resize', measure);
    window.addEventListener('pointermove', onPointer);
    document.addEventListener('pointerleave', onLeave);
    // iPhones only send the tilt after the visitor allows it, which needs a tap.
    type Ask = { requestPermission?: () => Promise<string> };
    const ask =
      typeof DeviceOrientationEvent === 'undefined' ? undefined : (DeviceOrientationEvent as unknown as Ask).requestPermission;
    const onFirstTap = () => {
      ask?.call(DeviceOrientationEvent).then((r) => r === 'granted' && window.addEventListener('deviceorientation', onTilt)).catch(() => {});
    };
    if (ask) window.addEventListener('click', onFirstTap, { once: true });
    else window.addEventListener('deviceorientation', onTilt);
    window.addEventListener('keydown', onKey);
    prev.addEventListener('click', onPrev);
    next.addEventListener('click', onNext);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(cutTimer);
      html.classList.remove('flow-js');
      (window as { __flow?: boolean }).__flow = false;
      stage.removeEventListener('focusin', onFocus);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('deviceorientation', onTilt);
      window.removeEventListener('click', onFirstTap);
      window.removeEventListener('keydown', onKey);
      prev.removeEventListener('click', onPrev);
      next.removeEventListener('click', onNext);
    };
    // ps is rebuilt from books.length each render; books.length is what changes it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [books.length]);

  return (
    <div ref={root} className={s.root}>
      <div className={s.stage} data-stage data-dark="false">
        {/* Shown from the start, so the page is not blank while the script loads. */}
        <section className={`${s.layer} ${s.hero}`} data-layer="hero" aria-label="Home" data-on="true" style={{ opacity: 1 }}>
          <div className={s.heroText} data-hero-text>
            <div className={s.mono}>{handle}</div>
            <h1 className={s.statement}>{statement}</h1>
          </div>
          <div className={s.laptop} data-laptop>
            <div className={s.lid}>
              <div className={s.screen} data-screen>
                {enhet.live ? (
                  <iframe src={enhet.url} title="Enhet Studio" loading="lazy" tabIndex={-1} inert />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={enhet.still} alt="Enhet Studio, the label I run: its home page" width={1280} height={800} />
                )}
              </div>
            </div>
            <div className={s.base} aria-hidden />
          </div>
        </section>

        <section className={s.layer} data-layer="about" aria-label="About me">
          <Fill tokens={about} id="flow-about" />
        </section>

        <section className={`${s.layer} ${s.night}`} data-layer="night" aria-label="The machine">
          <div className={s.nightHead}>
            <div className={s.mono}>enhet studio · the machine works at night</div>
            <div className={s.count} data-count>
              {counts.total}
            </div>
            <p className={s.facts}>
              {/* The sentence is the grid's legend: each count wears its cells' look. */}
              {counts.total ? (
                <>
                  Nights in the log. <span className={s.kFel}>{counts.failed} failed</span>.{' '}
                  <span className={s.kHopp}>{counts.skipped} skipped</span>.{' '}
                  <span className={s.kMerged}>{counts.merged} delivered something that got merged</span>. Every one is in
                  the log.
                </>
              ) : (
                'No nights in the log yet.'
              )}
            </p>
          </div>
          <div className={s.grid} aria-hidden>
            {nights.map((n, i) => (
              <b key={i} data-cell data-k={n || 'ok'} />
            ))}
          </div>
        </section>

        <section className={`${s.layer} ${s.night}`} data-layer="ads" aria-label="Enhet Studio's ads">
          <div className={s.adRow} data-ads>
            {ads.map((ad) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={ad.src} data-ad src={ad.src} alt={ad.alt} width={ad.width} height={ad.height} loading="lazy" />
            ))}
          </div>
        </section>

        <section className={`${s.layer} ${s.books}`} data-layer="books" aria-label="Things I've built">
          <div className={s.lamp} aria-hidden />
          {books.length ? (
            books.map((b, i) => (
              <div key={b.slug} className={s.card} data-card data-open={String(i === 0)}>
                <div className={s.mono}>
                  {String(i + 1).padStart(2, '0')} / {String(books.length).padStart(2, '0')} · {b.statusLabel.toLowerCase()}
                </div>
                <h2>{b.name}</h2>
                <p>{b.summary}</p>
                <div className={s.links}>
                  <a href={`/work/${b.slug}/`}>Read about it</a>
                  {b.link && <a href={b.link.href}>{b.link.label} ↗</a>}
                </div>
              </div>
            ))
          ) : (
            <div className={s.card}>
              <h2>Nothing on the shelf yet</h2>
            </div>
          )}
          <div className={s.shelf} aria-hidden>
            {books.map((b, i) => (
              <b key={b.slug} data-spine data-open={String(i === 0)} style={{ background: b.color, height: 90 + ((i * 37) % 60) }} />
            ))}
          </div>
          <div className={`${s.mono} ${s.hint}`}>scroll, or use the arrow keys, for the next one</div>
        </section>

        <section className={s.layer} data-layer="hi" aria-label="Say hi">
          <Fill tokens={hi} id="flow-hi" />
          <nav className={s.more} aria-label="More">
            {more.map((m) => (
              <a key={m.href} href={m.href}>
                {m.label}
              </a>
            ))}
          </nav>
        </section>

        <div className={s.hand} data-hand aria-hidden />
      </div>
      <div className={s.spacer} data-spacer aria-hidden style={{ height: `${(totalLength(ps) + 1) * 100}lvh` }} />

      <nav className={s.menu} aria-label="Parts of this page">
        <button type="button" data-prev aria-label="Previous part">
          ‹
        </button>
        <span data-where>01 · home</span>
        <button type="button" data-next aria-label="Next part">
          ›
        </button>
      </nav>
    </div>
  );
}
