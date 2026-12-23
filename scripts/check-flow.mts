/**
 * Checks for lib/flow.ts, the timing of the home page's story. Run with
 * `npm run check`. Each assert names the behaviour it pins.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ads } from '../content/ads.ts';
import { apps } from '../content/apps.ts';
import { fitNights, FLYERS, nextStop, nightCounts, readNights, sectionAt, SECTIONS, stopOf, story, type StoryInput } from '../lib/flow.ts';

const now: StoryInput = { books: 7, nights: 37, merged: 1, ads: 3, adsInRow: true };
const shapes: StoryInput[] = [now, { ...now, adsInRow: false }, { ...now, books: 0 }, { ...now, books: 1 }, { ...now, books: 30 }, { ...now, nights: 0, merged: 0 }, { ...now, nights: 1, merged: 0 }, { ...now, nights: 365, merged: 9 }, { ...now, ads: 0 }];

for (const s of shapes) {
  const st = story(s);
  const name = JSON.stringify(s);
  // Every part the menu names is there, in order, and has somewhere to stop.
  assert.deepEqual(st.marks.map((m) => m.section), [...SECTIONS], name);
  assert.ok(st.marks.every((m, i) => i === 0 || m.t > st.marks[i - 1].t), `${name}: sections in order`);
  assert.ok(st.stops.every((t, i) => i === 0 || t > st.stops[i - 1]), `${name}: stops in order`);
  assert.deepEqual([...new Set(st.stops.map((t) => sectionAt(st, t)))], [...SECTIONS], `${name}: a stop in every section`);
  // The menu's list leads to a stop in the part it names, whatever is on the page.
  for (const section of SECTIONS) assert.equal(sectionAt(st, stopOf(st, section)), section, `${name}: the menu leads to ${section}`);
  // It ends: the last stop is say hi, inside the story, with nothing after it but a short hold.
  assert.ok(st.length > st.stops.at(-1)! && st.length - st.stops.at(-1)! < 1, `${name}: ends after say hi`);
  // One stop per book, and an empty shelf still has one.
  assert.equal(st.shelf.length, Math.max(1, s.books), name);
  assert.ok(st.shelf.every((t) => st.stops.includes(t)), `${name}: the menu stops at every book`);
  // The menu and the ground turn dark and light together with the parts they belong to.
  assert.ok(st.dark[0] < st.marks[3].t && st.dark[1] > st.shelf.at(-1)!, name);
}

// The green night gets its own stop, and only when there is one.
const stopsIn = (s: StoryInput, section: string) => story(s).stops.filter((t) => sectionAt(story(s), t) === section).length;
assert.equal(stopsIn(now, 'the machine'), 3, 'the count, the green night, the ads');
assert.equal(stopsIn({ ...now, merged: 0 }, 'the machine'), 2);
assert.equal(stopsIn({ ...now, merged: 9 }, 'the machine'), 3, 'several merged nights are still one moment');
// Ads that do not fit side by side are shown one at a time, each with its own stop.
assert.equal(stopsIn({ ...now, adsInRow: false }, 'the machine'), 5);

// About me is held to be read before it falls (Samuel, 2026-12-21: it went too fast).
const st = story(now);
assert.ok(st.at.fall - st.stops[2] >= 0.6, 'about me is held');
// So did the last book (D-005): it stays open before say hi begins.
assert.ok(st.at.lights - st.shelf.at(-1)! >= 0.5, 'the last book is held');
assert.ok(story({ ...now, books: 100 }).length < 28, 'a full shelf does not make the page endless');

// The arrows go to the next stop from wherever the reader is, and nowhere past the ends.
assert.equal(nextStop([0, 2, 5], 0, 1), 2);
assert.equal(nextStop([0, 2, 5], 2.01, 1), 5, 'standing on a stop is not going to it');
assert.equal(nextStop([0, 2, 5], 1.99, -1), 0);
assert.equal(nextStop([0, 2, 5], 3, -1), 2);
assert.equal(nextStop([0, 2, 5], 5, 1), undefined);
assert.equal(nextStop([0, 2, 5], 0, -1), undefined);

// Every night gets a window of its own, inside the wall and never over the count.
for (const [w, h, right, bottom] of [[343, 420, 390, 210], [1267, 620, 506, 420]]) {
  const x0 = w * 0.07;
  for (const n of [0, 1, 37, 365]) {
    const f = fitNights(n, { x: x0, y: 50, w, h }, { right, bottom });
    assert.equal(f.spots.length, n);
    assert.equal(new Set(f.spots.map(String)).size, n, `${n} windows, none on top of another`);
    for (const [x, y] of f.spots) {
      assert.ok(x >= x0 - 1 && x + f.size <= x0 + w + 1 && y >= 49 && y + f.size <= 51 + h, `${n}: inside the wall`);
      assert.ok(x >= right || y >= bottom, `${n}: not over the count`);
    }
    assert.ok(f.size <= 150);
  }
}

// The timing makes room for as many apps as there are.
assert.equal(apps.length, FLYERS);

// Nights come from another site's file: unknown values are ordinary nights, a non-list is none.
assert.deepEqual(readNights(['fel', 'x', null, 'mergad', 'hopp']), ['fel', '', '', 'mergad', 'hopp']);
assert.deepEqual(readNights({ rutor: [] }), []);
assert.deepEqual(nightCounts(readNights(['fel', 'hopp', '', 'mergad', 'fel'])), { total: 5, failed: 2, skipped: 1, merged: 1 });

// The committed copy the build falls back on is readable.
const committed = JSON.parse(readFileSync(new URL('../data/nights.json', import.meta.url), 'utf8'));
const counts = nightCounts(readNights(committed.rutor));
assert.ok(counts.total > 0);
// The ad that counts the nights is a picture. It has to say what the wall beside it says.
assert.ok(
  ads.some((ad) => ad.alt.includes(`${counts.total} nights: ${counts.failed} failed, ${counts.skipped} skipped, ${counts.merged} delivered`)),
  'public/ads/natter.webp and data/nights.json count different nights: capture the ad again',
);

console.log('flow: ok');
