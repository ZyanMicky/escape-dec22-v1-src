// MOTHLIGHT VAULT — hand-in program (Node 22+, standard library only).
// Copies this repository's game/ and screenshots/ to the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the vendored make.fun library, exactly as the kit requires.
//
// The keeper's manifest below is this entry's own authored check: it reads the
// game's data tables and refuses to hand in a vault whose locks, tools,
// hotspots or clue chains no longer match the title the screenshots promise.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, type DossierCaps } from './vendor/makefun-game.ts';
// @ts-expect-error plain JS game data, shared with the browser build
import { ITEMS, LOCKS, HOTSPOTS, CLUE_CHAINS } from './game/src/data.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// --- keeper's manifest: the numbers in the title, counted, not claimed ---
const manifest = {
  locks: LOCKS.length,
  tools: ITEMS.length,
  hotspots: HOTSPOTS.length,
  clueChains: CLUE_CHAINS.length,
};
const promised = { locks: 3, tools: 6, hotspots: 9, clueChains: 4 };
for (const [key, want] of Object.entries(promised)) {
  const got = manifest[key as keyof typeof manifest];
  if (got !== want) throw new Error(`manifest mismatch: ${key} is ${got}, title promises ${want}`);
}
console.log(
  `MOTHLIGHT VAULT manifest: ${manifest.locks} locks · ${manifest.tools} tools · ` +
  `${manifest.hotspots} hotspots · ${manifest.clueChains} clue chains — handing in.`,
);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: Math.min(4, DOSSIER_MAX_IMAGES), max_bytes: Math.min(262144, DOSSIER_MAX_BYTES) },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
