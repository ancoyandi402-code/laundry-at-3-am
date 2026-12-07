/* main.ts — hands "Laundry at 3 AM" in to make.fun.
   Copies game/ and screenshots/ from this repository into the output
   directory, then writes /output/dossier.json with buildDossier from the
   kit's vendor/makefun-game.ts (unchanged). Node 22, standard library only:
   nothing is installed before this runs, so it imports nothing but node:*
   and the vendor library. Deterministic: same files in, same bytes out. */

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

/* The caps the gate scores against (RULES.txt): the dossier's text cap, the
   screenshot count and byte caps, and game/'s file and byte caps. */
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

/* The directory this file lives in is the repository root. */
function repositoryRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

/* Where the entry goes: MAKEFUN_OUTPUT_DIR outside the grader, /output in it,
   ./out as a last resort. Never the repository itself. */
function outputDir(repoRoot: string): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv !== '') return fromEnv;
  if (existsSync('/output') && statSync('/output').isDirectory()) return '/output';
  return join(repoRoot, 'out');
}

/* Count the plain files under a directory, in code-unit order, for the log. */
function listFiles(dir: string, prefix = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const path = prefix === '' ? entry.name : prefix + '/' + entry.name;
    if (entry.isDirectory()) found.push(...listFiles(join(dir, entry.name), path));
    else if (entry.isFile()) found.push(path);
    else throw new Error('refused: ' + path + ' is not a plain file');
  }
  return found;
}

/* Copy one tree, file by file, in sorted order. */
function copyTree(source: string, dest: string): string[] {
  const files = listFiles(source);
  for (const file of files) {
    const target = join(dest, file);
    mkdirSync(dirname(target), { recursive: true });
    cpSync(join(source, file), target);
  }
  return files;
}

/* Check the finished output before reporting success: the page is there, the
   dossier is there and inside its byte cap, and the screenshots number 3-4. */
function verifyOutput(out: string, shotFiles: string[]): void {
  const dossierPath = join(out, 'dossier.json');
  if (!existsSync(dossierPath)) throw new Error('dossier.json: missing from ' + out);
  const dossierBytes = statSync(dossierPath).size;
  if (dossierBytes > 1572864) {
    throw new Error('dossier.json: ' + dossierBytes + ' bytes, over the 1.5 MiB cap');
  }
  if (shotFiles.length < 3 || shotFiles.length > 4) {
    throw new Error('screenshots/: ' + shotFiles.length + ' files, the bounty wants 3 or 4');
  }
  console.log('verified: dossier.json ' + dossierBytes + ' bytes, ' + shotFiles.length + ' screenshots');
}

/* Empty the output directory without removing the directory itself: the
   grader's /output is a mount point the program cannot remove, rename or
   recreate, so clear only the entries inside it. /output starts empty, so
   this is a no-op on the first run and a clean slate on the second. */
function clearOutputDir(out: string): void {
  mkdirSync(out, { recursive: true });
  for (const entry of readdirSync(out)) {
    rmSync(join(out, entry), { recursive: true, force: true });
  }
}

/* Empty the output directory, then hand the entry in. */
function main(): void {
  const repoRoot = repositoryRoot();
  const out = outputDir(repoRoot);
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) {
    throw new Error('game/: no such directory in the repository');
  }
  if (!existsSync(join(gameDir, 'index.html'))) {
    throw new Error('game/index.html: no such file in the repository');
  }
  if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) {
    throw new Error('screenshots/: no such directory in the repository');
  }
  clearOutputDir(out);
  const gameFiles = copyTree(gameDir, join(out, 'game'));
  const shotFiles = copyTree(shotsDir, join(out, 'screenshots'));
  const dossier = buildDossier(out, DOSSIER_CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('laundry-at-3-am: ' + gameFiles.length + ' game files, ' + shotFiles.length + ' screenshots -> ' + out);
  console.log('dossier.json: ' + dossier.length + ' bytes');
  verifyOutput(out, shotFiles);
}

main();
