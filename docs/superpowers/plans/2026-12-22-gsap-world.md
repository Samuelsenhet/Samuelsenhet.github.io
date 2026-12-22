# One world, moved by GSAP: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Build the approved sketches into the site: a GSAP-driven home page and the other pages in the same world.
**Architecture:** Pure timing and geometry in `lib/`, checked by `npm run check`. Server components render every word;
small client components add motion on top and revert it on unmount.
**Tech Stack:** Next.js 16 static export, React 19, GSAP 3.15.1, CSS Modules.
**Spec:** `docs/superpowers/specs/2026-12-22-gsap-world-design.md`

## Global Constraints

- Words come from `content/` and the existing pages, unchanged. No new dependency.
- Every page is readable without JavaScript and with reduced motion. Tap targets are at least 44 px.
- `components/library/` and its styles stay as they are (`check-library` reads them).

## Review Focus

- More than one merged night in the log: the peak counts them and lights the last one.
- No nights, no books, or thirty books: the story still ends, and every stop is in order.
- Back to home from a page: the story is where you left it, without playing up to it.
- A slow network during a page change: the page never freezes; it gives up after 1 s.
- Tab into a part that is not showing: the story scrolls to it.

### Task 1: Timing and geometry
**Files:** `lib/flow.ts`, `lib/turn.ts`, `scripts/check-flow.mts`, `scripts/check-turn.mts`, `package.json`
**Produces:** `MOTION`, `SECTIONS`, `story(input): Story`, `fitNights(n, area, block): { size, spots }`,
`nextStop(stops, t, dir)`, `isBack(from, to)`, `openShape(rect, x, y, w, h): [from, to]`
- [ ] Write the checks. Run `npm run check`; expect a missing export.
- [ ] Implement, expect `flow: ok` and `turn: ok`, commit.

### Task 2: The home page
**Files:** `components/flow/Flow.tsx`, `components/flow/flow.module.css`, `content/apps.ts`, `components/AppIcon.tsx`, `app/page.tsx`
**Consumes:** Task 1. **Produces:** `apps`, `<AppIcon slug />`
- [ ] Port the approved sketch, with SSR markup, and commit.

### Task 3: The other pages and the page change
**Files:** `components/PageLink.tsx`, `components/Nav.tsx`, `components/Footer.tsx`, `components/pages/*`, `app/**/page.tsx`,
`app/not-found.tsx`, `app/layout.tsx`, `app/globals.css`. Delete `Chrome`, `Reveal`, `WorkGallery`, `PageHead`.
- [ ] Build the pages, then remove the styles nothing uses. Commit.

### Task 4: Prove it
- [ ] `check`, `typecheck`, `lint`, `build`. Then the built site in Chrome (1440 and 390 px) and WebKit: every page,
  clicks, Back, reduced motion, JavaScript off, page weight. Write D-006. Independent review, then the PR.
