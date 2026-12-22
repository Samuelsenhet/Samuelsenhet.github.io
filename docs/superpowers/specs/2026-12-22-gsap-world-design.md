# One world, moved by GSAP (design)

Date: 2026-12-22. Approved by Samuel by eye ("Godkänner") from two clickable sketches in `scratch/gsap-flode/`
(local, not in git): `index.html` (home) and `skiss-2.html` (home and every other page). Words are the site's own.

## Why

The home page barely moved, and one click from it led to another site: a dark template with a frame and small
letterspaced capitals. The contact page showed four icons and no addresses.

## Goals

1. **Home:** the same six parts and words, with the apps travelling through all of them. They lift off the phone on
   Enhet Studio's screen, land in "I build apps on my own", drop to the machine's floor, jump into the books' spines
   and gather at say hi. One peak: the night that got merged fills the screen.
2. **About:** MÄÄK's icon rolls down the seven jobs. Eighteen dots gather into Prata Öppet's circle.
3. **Every project:** the seven books lie in a pile that fits one phone screen. A book grows into its project page,
   in its own colour, and shrinks back when you return by a link on the site.
4. **Writing:** the newest text lies as a sheet that opens. In the article, the rule is played once; the rest is still.
5. **Contact:** every address in full. The email address can be copied.
6. **Between pages:** a circle of light from what you pressed. One menu, at the bottom, on every page but home.

## Non-goals

New texts. Motion in an article's running text. A 3D scene. Publishing Enhet Studio.

## Anti-goals

Parts that fly past (Samuel, twice). A page that is blank or unreadable without JavaScript or with reduced motion.

## Decisions

| What | Decision |
|---|---|
| Engine | `gsap` 3.15.1 with ScrollTrigger and SplitText; Draggable and InertiaPlugin on the home page only. No `@gsap/react`: `gsap.context()` and `gsap.matchMedia()` clean up. |
| Where the times live | `story()` in `lib/flow.ts`, pure and checked: every beat, menu stop and section mark, in screens of scroll. `Flow.tsx` only places things and plays them. |
| Between pages | The browser's View Transitions, shapes from `lib/turn.ts`. With reduced motion a 0.15 s cross-fade; without support a plain page change. Focus moves to the page's heading, Escape goes to the page above, and home and the lists are where you left them. **Differs from the sketch:** the browser's own Back is not animated by us, since phones already animate the swipe. |
| Entrances | **Differs from the sketch:** books falling, letters dropping and titles rising play only when you arrive by a link on the site. A page opened directly is shown whole at once, so nothing appears, hides and appears again. |
| Theme | Light by default. `.dark` moves from `<html>` to Every project. The project page takes its book's colour. |
| Motion values | The sketch's sliders as they stood: `MOTION` in `lib/flow.ts`. |
| Kept from before | The tilt toward the pointer or the phone's lean, focus scrolling the story to what Tab reaches, arrow keys, `enhetStudio.live`. |

## Approaches

1. **GSAP on the site's own markup, the same world on every page (chosen).**
2. Only the look carried over, almost no motion. Quick, but the pages would read as attachments.
3. Everything in one scroll. Home is already about 24 screens, and projects would lose their own addresses.

## Left to the builder

File layout, and how the plain no-JavaScript page looks.
