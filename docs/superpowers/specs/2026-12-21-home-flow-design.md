# The home page as one scroll story (design)

Date: 2026-12-21. Approved sketch: `scratch/flode.html` (local, not in git), approved by Samuel by eye
("ser bra ut för nu"). Research and decisions: `~/Documents/Default Project/scratch/samuel-dev-vivian-uppdrag.md`.

## Why

Samuel wants the home page to be a site people play with, in the form of playwithvivian.com/portfolio: one fixed
scene that turns into the next part as you scroll, with one thing to touch in each part. The form is borrowed;
her text, figure, objects (click-wheel player, projector, dog) and code are not.

The site stays Samuel's own. Enhet Studio is a separate site on its own address (enhet-studio.github.io) and is
only *shown* here, on the computer's screen.

## Goals

1. Six parts, each growing out of the last: home, into the screen, about me, the machine, things I've built, say hi.
2. The computer tilts toward the pointer (at most 8 degrees, with a spring); scroll zooms into its screen.
3. The about and say-hi paragraphs fill word by word, with the real app icons next to the words.
4. The machine part counts the nights in the log and raises the grid from Enhet Studio's own data.
5. The shelf shows every project in `content/projects.ts` as a book, one at a time, coloured from `bookLooks`.
6. Works on a 390 px phone, with reduced motion, and without JavaScript (the parts stack as plain sections).

## Non-goals

- The figure. A still of Samuel's figure holding the computer, plus a 45-frame head turn, comes later. The
  layout leaves the computer where the figure's hands will be.
- Sound, a dance on press, hearts.
- Changing `/work`, `/writing`, `/about` or `/contact`.

## Anti-goals

- Copying anything of hers beyond the form.
- Showing Enhet Studio's live page before it is published: until `enhetStudio.live` is true the screen shows a
  still picture of it and no link.
- A three.js dependency for a page that has no 3D.

## Decisions

| What | Decision |
|---|---|
| Colours | The site's own tokens (`app/globals.css`): the light set for home, about and say hi, the dark set for the machine and the shelf. Fonts unchanged. |
| The screen | `profile.enhetStudio = { url, live }`. `live: false`: `public/enhet-studio.jpg`, a 1280×800 picture of the page. `live: true`: an iframe of the url. |
| Nights | `data/nights.json`, written at build by `scripts/fetch-nights.mjs` from `<enhetStudio.url>/sajtdata.json`, keeping the committed file when the fetch fails (the same pattern as `fetch-repos.mjs`). |
| Hittegods | Added to `content/projects.ts` and `bookLooks`, so it is on the shelf and gets a project page. |
| `/about`, `/contact` | **Kept.** They hold text the home page cannot carry (six paragraphs on About; LinkedIn and GitHub on Contact). Say hi links to both. This departs from the plan discussed in chat; see the PR. |
| The 3D résumé | Removed from the home page (`HomeScene`, `Scene`, `Resume`), with `three`, `postprocessing` and the 2 MB model. Replaces D-002 and D-003 as D-004. `RepoList` moves to `/work`. |
| Chrome and footer | Not drawn on the home page; say hi carries the footer's links. |
| Motion values | From the sketch's sliders: `TILT_MAX_DEG 8`, `TILT_STIFFNESS 0.08`, `TILT_DAMPING 0.78`, `ZOOM_EASE_POWER 2.2`, `FILL_SOFTNESS_WORDS 3`, part lengths as in the sketch. |

## Approaches

1. **One client component driving a fixed stage from scroll position (chosen).** The sketch's engine, ported:
   a scroll spacer gives the page height, one `requestAnimationFrame` loop maps scroll to the active part and
   its progress, and sets styles. No new dependency.
2. GSAP ScrollTrigger with pinned sections. Familiar API, but a new dependency for what forty lines do.
3. CSS scroll-driven animations (`animation-timeline: scroll()`). No JS, but not in every browser this site
   targets yet, and the tilt needs JS anyway.

## Left to the builder

File layout inside `components/flow/`, the no-JS fallback's exact look, and how the pure scroll maths is split
out for its check (`npm run check`).
