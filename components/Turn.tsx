'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { isBack, openShape, PAGE_OPEN_S, parentOf } from '@/lib/turn';

type Router = ReturnType<typeof useRouter>;

/** The page a link on this site just led to, and where on it: null if it was opened directly, or by the browser's own Back. */
let arrived: { path: string; back: boolean; y: number } | null = null;
/** Called when the page the reader asked for is on the page. */
let landed: (() => void) | null = null;
let turning = false;
const kept = new Map<string, number>();
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** How the reader came to `path`. Only a page entered by a link plays its entrance: opened directly it is already painted, and would blink. */
export const arrival = (path: string) => (arrived?.path === path ? arrived : null);

/** The book or sheet on this page that opens `path`, unless its part of the page is not showing. */
const twin = (path: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-opens="${path}"]`)].find((e) => !e.closest('[data-away]')) ?? null;
const box = (el: Element | null) => el?.getBoundingClientRect() ?? null;

/** Leads to another page on the site, as light from what was pressed. */
function turn(router: Router, from: string, to: string, pressed?: DOMRect) {
  if (turning) return;
  const back = isBack(from, to);
  const [w, h] = [window.innerWidth, window.innerHeight];
  const x = pressed ? pressed.left + pressed.width / 2 : w / 2;
  const y = pressed ? pressed.top + pressed.height / 2 : h - 40;
  let shape = back ? null : openShape(box(twin(to)), x, y, w, h);
  kept.set(from, window.scrollY);
  arrived = { path: to, back, y: back ? (kept.get(to) ?? 0) : 0 };
  const { y: top } = arrived;

  const show = () =>
    new Promise<boolean>((done) => {
      // ponytail: the old page stands still while the new one loads; it is prefetched, and after a second we stop waiting.
      const late = setTimeout(() => done(false), 1000);
      landed = () => {
        clearTimeout(late);
        // The way back lands where you left it. Home puts itself back (Flow.tsx).
        if (back && to !== '/') window.scrollTo({ top, behavior: 'instant' });
        // Back on the book you came from; otherwise at the top of the page.
        const start = (back && twin(from)?.closest('a')) || document.querySelector<HTMLElement>('main h1[tabindex], [data-next]');
        start?.focus({ preventScroll: true });
        done(true);
      };
      router.push(to, { scroll: !back });
    });

  if (!document.startViewTransition) return void show();
  turning = true;
  const root = document.documentElement;
  root.dataset.turn = back ? 'back' : 'in';
  const t = document.startViewTransition(async () => {
    if (!(await show())) return t.skipTransition();
    shape ??= openShape(box(twin(from)), x, y, w, h);
  });
  t.ready
    .then(() => {
      if (!shape || calm()) return;
      const out = shape[0].startsWith('inset');
      root.animate(
        { clipPath: back ? [shape[1], shape[0]] : shape },
        {
          duration: PAGE_OPEN_S * 1000,
          easing: back || out ? 'cubic-bezier(0.76, 0, 0.24, 1)' : 'cubic-bezier(0.32, 0, 0.67, 0)',
          fill: 'forwards',
          pseudoElement: `::view-transition-${back ? 'old' : 'new'}(root)`,
        },
      );
    })
    .catch(() => {}); // Skipped: the new page is simply there.
  t.finished.finally(() => {
    turning = false;
    delete root.dataset.turn;
  });
}

/** Tells `turn` that a page has landed, and lets Escape go to the page above. In the layout, after the page itself. */
export function Turn() {
  const router = useRouter();
  const path = usePathname();

  useLayoutEffect(() => {
    landed?.();
    landed = null;
  }, [path]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && path !== '/' && !e.defaultPrevented) turn(router, path, parentOf(path));
    };
    const onPop = () => {
      arrived = null;
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', onPop);
    };
  }, [router, path]);

  return null;
}

/** A link to another page on this site. Works as a plain link without JavaScript, and in a new tab. */
export function PageLink({ href, ...rest }: { href: string } & Omit<React.ComponentProps<typeof Link>, 'href' | 'onClick' | 'onNavigate'>) {
  const router = useRouter();
  const path = usePathname();
  const pressed = useRef<DOMRect>(undefined);
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        pressed.current = e.currentTarget.getBoundingClientRect();
      }}
      onNavigate={(e) => {
        e.preventDefault();
        if (href === path) return window.scrollTo({ top: 0, behavior: calm() ? 'instant' : 'smooth' });
        turn(router, path, href, pressed.current);
      }}
    />
  );
}
