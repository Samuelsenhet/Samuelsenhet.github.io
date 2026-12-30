/**
 * Every built page can be shared: the four Open Graph properties the protocol
 * requires, the page's own address, and an image that is really in the build.
 * Runs after `npm run build` (postbuild), so a page without them is not deployed.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const site = JSON.parse(readFileSync('package.json', 'utf8')).homepage;
const pages = readdirSync('out', { recursive: true }).filter((f) => f.endsWith('index.html') && !/^(404|_not-found)\//.test(f));
assert.ok(pages.length > 6, `only ${pages.length} pages in out/`);

const wrong = [];
for (const page of pages) {
  const html = readFileSync(join('out', page), 'utf8');
  const og = (name) => html.match(new RegExp(`<meta property="og:${name}" content="([^"]*)"`))?.[1];
  const path = page === 'index.html' ? '/' : `/${dirname(page)}/`;
  for (const name of ['title', 'type', 'image', 'url']) if (!og(name)) wrong.push(`${path}: og:${name} is missing`);
  if (og('url') && new URL(og('url')).href !== site + path) wrong.push(`${path}: og:url is ${og('url')}`);
  if (og('image') && !(og('image').startsWith(`${site}/`) && existsSync(join('out', new URL(og('image')).pathname)))) wrong.push(`${path}: og:image ${og('image')} is not in the build`);
}
assert.deepEqual(wrong, []);
console.log(`share: ${pages.length} pages ok`);
