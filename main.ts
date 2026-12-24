// Aurelia Wilds hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into /output and writes
// /output/dossier.json with the vendored make.fun library, byte for byte.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function makeReadable(dir: string): void {
  // Outputs are collected as another user: files 0644, folders 0755.
  // Never chmod the /output root itself (the grader owns it; EPERM).
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    try {
      if (entry.isDirectory()) {
        chmodSync(path, 0o755);
        makeReadable(path);
      } else {
        chmodSync(path, 0o644);
      }
    } catch {
      // Best effort only; the copy above already produced readable files.
    }
  }
}

mkdirSync(join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
try {
  chmodSync(join(out, 'dossier.json'), 0o644);
} catch {
  // See makeReadable: never let a chmod failure fail the hand-in.
}
makeReadable(join(out, 'game'));
makeReadable(join(out, 'screenshots'));
console.log('Aurelia Wilds: game, screenshots and dossier.json written to', out);
