/** Checks for lib/turn.ts, how one page opens over another. Run with `npm run check`. */
import assert from 'node:assert/strict';
import { isBack, openShape } from '../lib/turn.ts';

// Home, or the list a page belongs to, is the way back; everything else is a way in.
assert.equal(isBack('/work/maak/', '/work/'), true);
assert.equal(isBack('/work/maak/', '/'), true);
assert.equal(isBack('/about/', '/'), true);
assert.equal(isBack('/', '/work/'), false);
assert.equal(isBack('/work/', '/work/maak/'), false);
assert.equal(isBack('/work/maak/', '/work/hand/'), false);
assert.equal(isBack('/writing/a/', '/work/'), false);

// From a thing on screen the page grows out of its box; clipped at the screen's edges.
const [box, whole] = openShape({ left: 20, top: 100, right: 370, bottom: 150 }, 0, 0, 390, 664);
assert.equal(box, 'inset(100px 20px 514px 20px round 5px)');
assert.equal(whole, 'inset(0px 0px 0px 0px round 0px)');
assert.match(openShape({ left: -10, top: 600, right: 300, bottom: 700 }, 0, 0, 390, 664)[0], /^inset\(600px 90px 0px 0px/);

// Something off screen has no box to grow from: a circle that reaches the farthest corner.
assert.deepEqual(openShape({ left: 0, top: 700, right: 300, bottom: 750 }, 0, 0, 300, 400), ['circle(0px at 0px 0px)', 'circle(500px at 0px 0px)']);
assert.deepEqual(openShape(null, 300, 0, 300, 400), ['circle(0px at 300px 0px)', 'circle(500px at 300px 0px)']);

console.log('turn: ok');
