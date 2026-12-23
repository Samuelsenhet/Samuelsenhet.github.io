'use client';

import { useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { MOTION } from '@/lib/flow';
import { PAGE_OPEN_S } from '@/lib/turn';
import { arrival } from './Turn';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

/** Set by eye in the approved sketch, as were PAGE_OPEN_S and MOTION. */
const PILE_DROP_S = 1.1;
const RULE_STEP_S = 1.6;
const { SCRUB_SMOOTH_S } = MOTION;

type Page = {
  $: (sel: string) => HTMLElement | null;
  $$: (sel: string) => HTMLElement[];
  /** The page was entered by a link, so it may make an entrance. */
  enter: boolean;
  /** Already on screen on a page that was not entered: moving it now would blink. */
  seen: (el: Element) => boolean;
};

/** Every `from` starts on top of a finished page: without JavaScript, or with reduced motion, the page is simply there. */
const motions = {
  about({ $, $$, enter, seen }: Page) {
    if (enter) gsap.from(SplitText.create($('h1'), { type: 'words', aria: 'none' }).words, { opacity: 0.12, duration: 0.5, stagger: { amount: 1 }, delay: 0.3 });

    // MÄÄK's icon rolls down the seven jobs, and each is lit as it passes.
    const list = $('.jobs')!;
    const jobs = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: list, start: 'top 72%', end: 'bottom 62%', scrub: SCRUB_SMOOTH_S, invalidateOnRefresh: true },
    });
    jobs.from('.roll', { y: () => 52 - list.offsetHeight, rotation: -360, duration: 1 }, 0).from('.rail b', { scaleY: 0, duration: 1 }, 0);
    $$('.jobs li').forEach((li) => jobs.from(li, { opacity: 0.18, duration: 0.08 }, Math.max(0, (li.offsetTop - 20) / list.offsetHeight)));

    const pop = (el: HTMLElement | HTMLElement[], trigger: Element, vars: gsap.TweenVars) => {
      if (!seen(trigger)) gsap.from(el, { scale: 0, ease: 'back.out(1.8)', scrollTrigger: { trigger, start: 'top 76%' }, ...vars });
    };
    pop($('.tag')!, $('.tag')!, { transformOrigin: '0 50%', duration: 0.6 });
    pop($$('.three .app-icon'), $('.three')!, { rotation: -90, duration: 0.7, stagger: 0.16 });

    // Eighteen dots from all over the screen gather into the circle.
    const circle = $('.circle')!;
    const random = gsap.utils.random;
    gsap.from('.circle i', {
      x: () => random(-0.5, 0.5) * window.innerWidth * 0.9,
      y: () => random(-0.7, 0.7) * circle.offsetHeight,
      opacity: 0.25,
      duration: 1,
      ease: 'power2.inOut',
      stagger: { amount: 0.35, from: 'random' },
      scrollTrigger: { trigger: circle, start: 'top 92%', end: 'center 54%', scrub: SCRUB_SMOOTH_S },
    });
    gsap.from('.circle p', { opacity: 0.15, ease: 'none', scrollTrigger: { trigger: circle, start: 'top 60%', end: 'center 58%', scrub: true } });
  },

  // The books fall into their pile.
  work({ $$, enter }: Page) {
    const books = $$('.pile li');
    if (enter && books.length)
      gsap.from(books, {
        y: (i) => -books[i].offsetTop - 420,
        rotation: (i) => [5, -4, 3, -6, 4, -3, 6][i % 7],
        duration: PILE_DROP_S,
        ease: 'bounce.out',
        stagger: { amount: 0.55, from: 'end' },
        delay: 0.3,
      });
  },

  project({ $, $$, enter, seen }: Page) {
    if (enter) {
      const title = SplitText.create($('.cover h1'), { type: 'words,chars', mask: 'chars', charsClass: 'char' });
      gsap.from(title.chars, { yPercent: 135, duration: 0.7, ease: 'power3.out', stagger: { amount: 0.3 }, delay: PAGE_OPEN_S * 0.55 });
      if ($('.cover .app-icon')) gsap.from('.cover .app-icon', { scale: 0, rotation: -120, duration: 0.7, ease: 'back.out(1.7)', delay: PAGE_OPEN_S * 0.6 });
    }
    const shots = $('.shots');
    if (shots && !seen(shots))
      gsap.from($$('.shots img'), { x: (i) => (1 - i) * 190, rotation: (i) => (i - 1) * 9, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: shots, start: 'top 72%' } });
  },

  // A plain text page: the generic page-turn (arrival, above) is enough.
  security() {},

  writing({ $, enter }: Page) {
    if (enter && $('.paper')) gsap.from('.paper', { y: window.innerHeight * 0.8, rotation: 5, duration: 1.1, ease: 'power3.out', delay: 0.25 });
  },

  // The rule is played once: a reference is written, the server puts the verse there, and the same words without one are struck.
  article({ $, $$, seen }: Page) {
    const rule = $('.rule');
    if (!rule) return;
    const [first, second, third] = $$('.rule .cap span');
    const reference = SplitText.create($('.rule code'), { type: 'chars', aria: 'none' }).chars;
    const verse = SplitText.create($('.rule .kept q'), { type: 'words', aria: 'none' }).words;
    const s = RULE_STEP_S;
    const tl = gsap.timeline(seen(rule) ? { paused: true } : { scrollTrigger: { trigger: rule, start: 'top 62%' } });
    tl.from(first, { opacity: 0.15, duration: 0.3 }, 0)
      .from(reference, { opacity: 0, duration: 0.01, stagger: 0.06 }, 0.2)
      .from(second, { opacity: 0.15, duration: 0.3 }, s)
      .from(verse, { opacity: 0, y: 14, duration: 0.4, ease: 'power2.out', stagger: 0.07 }, s + 0.3)
      .from('.rule .kept q', { backgroundSize: '0% 3px', duration: 0.5, ease: 'power2.inOut' }, s + 0.9)
      .from(third, { opacity: 0.15, duration: 0.3 }, s * 2)
      .from('.rule .struck', { opacity: 0, duration: 0.3 }, s * 2 + 0.2)
      .from('.rule .struck q', { backgroundSize: '0% 2px', duration: 0.5, ease: 'power2.inOut' }, s * 2 + 0.8);
    if (seen(rule)) tl.progress(1);
    const again = $('.rule button')!;
    again.hidden = false;
    again.onclick = () => tl.restart();
    return () => {
      again.hidden = true;
      again.onclick = null;
    };
  },

  contact({ $, enter }: Page) {
    const mail = $('.mail');
    if (!mail) return;
    const letters = SplitText.create(mail, { type: 'chars' }).chars;
    if (enter)
      gsap.from(letters, {
        y: -mail.offsetTop - 80,
        rotation: () => gsap.utils.random(-50, 50),
        duration: 1.1,
        ease: 'bounce.out',
        stagger: { amount: 0.45, from: 'random' },
        delay: 0.35,
      });
    // Copied: the address nods.
    const nod = () => {
      gsap.timeline().to(letters, { y: -16, duration: 0.16, ease: 'sine.out', stagger: 0.018 }).to(letters, { y: 0, duration: 0.4, ease: 'bounce.out', stagger: 0.018 }, 0.16);
    };
    const copy = $('.btn')!;
    copy.addEventListener('click', nod);
    return () => copy.removeEventListener('click', nod);
  },
};

/** A page's own motion, added on top of its finished markup and taken away again when the reader leaves. */
export function Move({ page, className, children }: { page: keyof typeof motions; className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();

  useLayoutEffect(() => {
    const el = ref.current!;
    const came = arrival(path);
    // Before anything is measured against the scroll: it still stands where the last page left it.
    if (came) window.scrollTo({ top: came.y, behavior: 'instant' });
    const mm = gsap.matchMedia(el);
    let first = true;
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const undo = motions[page]({
        $: (sel) => el.querySelector<HTMLElement>(sel),
        $$: (sel) => [...el.querySelectorAll<HTMLElement>(sel)],
        enter: first && came !== null && !came.back,
        seen: (e) => !(came && !came.back) && e.getBoundingClientRect().top < window.innerHeight,
      });
      first = false;
      return undo;
    });
    document.documentElement.classList.remove('about-js');
    return () => mm.revert();
  }, [page, path]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
