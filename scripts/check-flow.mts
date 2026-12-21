/**
 * Checks for lib/flow.ts, the home page's scroll maths. Run with `npm run check`.
 * Each assert names the behaviour it pins.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  bookAt,
  ease,
  nightCounts,
  partAt,
  parts,
  readNights,
  SECTIONS,
  landingAt,
  DONE_AT,
  SHELF_HOLD,
  partStart,
  sectionStart,
  totalLength,
  wordFill,
} from '../lib/flow.ts';

// Every section the menu names has at least one part, in the menu's order.
const ps = parts(7);
assert.deepEqual([...new Set(ps.map((p) => p.section))], [...SECTIONS]);

// The shelf grows half a screen per book, never below one book or above twelve,
// plus a hold on the last book so it does not hurry into say hi.
const shelf = (n: number) => parts(n).find((p) => p.id === 'books')!.len;
assert.equal(shelf(0), 0.5 + SHELF_HOLD);
assert.equal(shelf(7), 3.5 + SHELF_HOLD);
assert.equal(shelf(100), 6 + SHELF_HOLD);

// About me is held before the machine, and the ads have their own part inside the machine.
const len = (id: string) => ps.find((p) => p.id === id)!.len;
assert.ok(len('about') >= 2.2, 'about is long enough to read before the machine');
assert.equal(partAt(ps, partStart(ps, 'ads') + 0.01).section, 'the machine');
assert.ok(partStart(ps, 'ads') > partStart(ps, 'night'));
assert.ok(partStart(ps, 'ads') < partStart(ps, 'toBooks'));

// Scroll maps to the part it is in and how far in; past the end stays at the end.
assert.deepEqual(partAt(ps, 0), { index: 0, id: 'hero', t: 0, section: 'home' });
assert.equal(partAt(ps, 0.3).t, 0.5);
assert.equal(partAt(ps, 0.6).id, 'zoom');
assert.equal(partAt(ps, -5).id, 'hero');
const end = partAt(ps, totalLength(ps) + 10);
assert.equal(end.id, 'hi');
assert.equal(end.t, 1);

// The menu jumps to where a section starts.
assert.equal(sectionStart(ps, 'home'), 0);
assert.ok(Math.abs(sectionStart(ps, 'enhet studio') - 1.8) < 1e-9);
assert.equal(partAt(ps, sectionStart(ps, 'say hi') + 0.01).section, 'say hi');

// Keyboard focus scrolls to the part a layer belongs to; a part's start is where partAt begins it.
assert.equal(partStart(ps, 'hero'), 0);
assert.equal(partAt(ps, partStart(ps, 'about') + 0.001).id, 'about');
assert.equal(partAt(ps, partStart(ps, 'books') + 0.001).id, 'books');

// The menu lands where a section is finished: about filled, the nights counted, say hi filled.
assert.equal(landingAt(ps, 'home'), 0);
assert.equal(partAt(ps, landingAt(ps, 'about me')).id, 'about');
assert.ok(partAt(ps, landingAt(ps, 'about me')).t >= DONE_AT.about);
assert.equal(partAt(ps, landingAt(ps, 'the machine')).id, 'night');
assert.ok(partAt(ps, landingAt(ps, 'the machine')).t >= DONE_AT.night);
assert.equal(partAt(ps, landingAt(ps, "things i've built")).id, 'books');
assert.equal(bookAt(partAt(ps, landingAt(ps, "things i've built")).t, 7), 0);
assert.equal(partAt(ps, landingAt(ps, 'say hi')).id, 'hi');
assert.ok(partAt(ps, landingAt(ps, 'say hi')).t >= DONE_AT.hi);
for (const sec of SECTIONS) assert.equal(partAt(ps, landingAt(ps, sec)).section, sec);

// Ease starts at 0, ends at 1, passes the middle, and clamps outside.
assert.equal(ease(0), 0);
assert.equal(ease(1), 1);
assert.equal(ease(0.5), 0.5);
assert.equal(ease(2), 1);

// Words fill in order: the first lights before the last, and all are lit at the end.
assert.equal(wordFill(0, 10, 0), 0);
assert.ok(wordFill(0, 10, 0.3) > wordFill(9, 10, 0.3));
assert.equal(wordFill(9, 10, 1), 1);

// One book is open at a time, and an empty shelf opens none.
assert.equal(bookAt(0, 7), 0);
assert.equal(bookAt(0.999, 7), 6);
assert.equal(bookAt(1, 7), 6);
assert.equal(bookAt(0.5, 0), -1);
// The last book is open for its own half screen and the hold: 7 books, 4 screens, the last from 3/4.
assert.equal(bookAt(0.74, 7), 5);
assert.equal(bookAt(0.76, 7), 6);

// Nights come from another site's file: unknown values are ordinary nights, a non-list is none.
assert.deepEqual(readNights(['fel', 'x', null, 'mergad', 'hopp']), ['fel', '', '', 'mergad', 'hopp']);
assert.deepEqual(readNights({ rutor: [] }), []);
assert.deepEqual(nightCounts(readNights(['fel', 'hopp', '', 'mergad', 'fel'])), {
  total: 5,
  failed: 2,
  skipped: 1,
  merged: 1,
});

// The committed copy the build falls back on is readable.
const committed = JSON.parse(readFileSync(new URL('../data/nights.json', import.meta.url), 'utf8'));
assert.ok(readNights(committed.rutor).length > 0);

console.log('flow: ok');
