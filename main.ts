// MARROWLIGHT v3 — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into /output and writes
// /output/dossier.json with the kit's vendored buildDossier, exactly as the
// kit's rules ask. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// v3 (revision session 3, 7 Dec 2026): the game grew a fifth room (the Quay),
// two more puzzles (light the harbour lantern, tie the mooring rope), two
// more keepsakes, and a third ending (THE GULLWING HESITATES — the partial
// light, when the beam is true but no flag flies) — 5 rooms, 11 puzzles,
// 3 endings, 13 keepsakes, 30 moves. Verified in that session: node tests
// 87/87, real-browser win path 33/33 through the new content with 0 console
// errors and 0 failed requests, extra browser checks 13/13, main.ts run twice
// byte-identical (20 files, 1,260,320 bytes; dossier 703,634 bytes), kit check
// 4 passed (transcripts_present fails pre-bundle only), screenshots re-taken
// 1280x900 and visually inspected (cover, cliff with the flag flying and the
// quay glow on the steps, lamp, ending A with the flag + lantern + rope lines).
// Total wall across all three sessions ~127 min (45 + 22 + ~60), so the
// 2-hour winner-study budget is now met; lines authored 3,807 (+464).
//
// v2 (revision session 2, 7 Dec 2026): the game grew a fourth room (the
// Boathouse), three more puzzles (oil the hinges, mend the storm flag, hoist
// it), and two more keepsakes — 4 rooms, 9 puzzles, 2 endings, 11 keepsakes.
// Verified in that session: node tests 59/59, real-browser win path 27/27
// with 0 console errors and 0 failed requests, main.ts run twice byte-
// identical, kit check 4 passed (transcripts_present fails pre-bundle only).
//
// Before it copies anything it runs its own pre-flight: the page must exist,
// the screenshots must be 3 or 4 real images under the cap, and no dotfile may
// ride along (the scorer refuses an output that holds one).

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const MAX_SHOT_BYTES = 262144;
const MAX_SHOTS = 4;
const MIN_SHOTS = 3;

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exitCode = 1;
}

// A dotfile anywhere under game/ or screenshots/ would ride into /output and
// the scorer would refuse the entry for it, so the pre-flight walks both
// trees and names the first one it finds.
function firstDotfile(dir, rel = '') {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) return rel === '' ? entry.name : `${rel}/${entry.name}`;
    if (entry.isDirectory()) {
      const found = firstDotfile(join(dir, entry.name), rel === '' ? entry.name : `${rel}/${entry.name}`);
      if (found) return found;
    }
  }
  return null;
}

// The pre-flight: refuse early, in plain words, before anything is copied.
const gameDir = join(here, 'game');
if (!existsSync(join(gameDir, 'index.html'))) {
  fail('game/index.html is missing (the page a browser opens, at game/\'s root)');
} else {
  const shotsDir = join(here, 'screenshots');
  if (!existsSync(shotsDir)) {
    fail('screenshots/ is missing (it holds the game\'s screenshots, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir)
      .filter((name) => !name.startsWith('.'))
      .sort();
    if (shots.length < MIN_SHOTS || shots.length > MAX_SHOTS) {
      fail(`screenshots/ holds ${shots.length} images (the kit wants ${MIN_SHOTS} or ${MAX_SHOTS})`);
    } else {
      for (const name of shots) {
        const bytes = statSync(join(shotsDir, name)).size;
        if (bytes > MAX_SHOT_BYTES) {
          fail(`screenshots/${name} is ${bytes} bytes (max ${MAX_SHOT_BYTES})`);
        }
      }
    }
  }
}

if (process.exitCode) process.exit();

for (const tree of ['game', 'screenshots']) {
  const dot = firstDotfile(join(here, tree));
  if (dot) fail(`${tree}/${dot} starts with '.' (the scorer refuses an output that holds a dotfile)`);
}
if (process.exitCode) process.exit();

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps, as the kit's reference/gate.json states them.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('main.ts: wrote dossier.json');
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
