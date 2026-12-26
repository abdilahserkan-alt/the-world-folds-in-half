// THE WORLD FOLDS IN HALF — entry program.
//
// Hands the game to the grader: the static files under game/ and the four
// renders under screenshots/ are copied beside a dossier.json that the
// vendored make.fun library builds from them. Locally, point
// MAKEFUN_OUTPUT_DIR at a scratch folder:
//   MAKEFUN_OUTPUT_DIR=/tmp/fold-out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the bounty gate so a local run refuses exactly what the
// scorer would refuse: four screenshots, each at most 256 KiB, and a
// game tree that leaves room in the output budget for them.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max_bytes: 262144, max: 4 },
  game_path_max_bytes: 1000,
  game_max_bytes: 50331648,
  game_max_files: 993,
};

function copyTree(folder: string): void {
  const from = join(repoRoot, folder);
  const to = join(destination, folder);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  }
}

mkdirSync(destination, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  const dossier = buildDossier(destination, gateCaps);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
} catch (problem) {
  if (problem instanceof DossierError) {
    console.error(`entry refused: ${problem.message}`);
    process.exitCode = 1;
  } else {
    throw problem;
  }
}
