/**
 * Writes data/nights.json from Enhet Studio's public sajtdata.json at build
 * time: which nights the machine worked, failed, skipped or got something
 * merged. The home page's machine part counts them.
 *
 * Enhet Studio is its own site; this only reads what it publishes. If the
 * request fails (the site is not out yet, or the network is down) the
 * committed file is left exactly as it is and the build goes on.
 */
import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = 'https://enhet-studio.github.io/sajtdata.json';
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'nights.json');

try {
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`${SOURCE} responded ${res.status}`);
  const natter = (await res.json())?.natter;
  if (!natter || !Array.isArray(natter.rutor)) throw new Error('No natter.rutor in the response');
  await writeFile(OUT, `${JSON.stringify({ till: natter.till ?? null, rutor: natter.rutor }, null, 1)}\n`);
  console.log(`fetch-nights: ${natter.rutor.length} nights`);
} catch (err) {
  console.log(`fetch-nights: kept the committed file (${err instanceof Error ? err.message : err})`);
}
