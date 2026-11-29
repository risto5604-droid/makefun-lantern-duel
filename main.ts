// Lantern Duel — entrypoint (Node 22, standard library only).
//
// The grader runs this program twice; both runs must write identical bytes.
// It hands the game in: copies game/ and screenshots/ from beside this file
// into the output directory and writes /output/dossier.json with the vendored
// make.fun library — the summary the judge reads (screenshots + source).
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// NOTE on the output directory: the grader runs as an unprivileged user and
// /output is owned by root, so this program NEVER deletes the output
// directory itself — it only clears the directory's CONTENTS, then refills
// them. Deleting the directory would fail with EPERM and reject the entry.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_SCHEMA, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the competition's gate: the dossier may hold at most 160 KiB of
// source text, 4 screenshots of at most 256 KiB each, and game/ at most 993
// files / 48 MiB in all. buildDossier refuses anything over them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Remove every entry inside a directory, leaving the directory itself alone.
function emptyDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function handIn(): void {
  // Fresh output: clear contents only, never the directory itself.
  emptyDir(outDir);

  // The game and its screenshots, copied whole.
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }

  // The dossier, byte for byte as the vendored library writes it.
  let dossier: Uint8Array;
  try {
    dossier = buildDossier(outDir, caps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);

  // Read-back assert: the dossier must exist and be valid JSON of this schema.
  const parsed = JSON.parse(readFileSync(dossierPath, 'utf8')) as { schema?: unknown };
  if (parsed.schema !== DOSSIER_SCHEMA) {
    console.error(`main.ts: dossier.json failed read-back: schema is ${String(parsed.schema)}`);
    process.exitCode = 1;
    return;
  }
  console.log(`main.ts: wrote ${dossierPath} (${dossier.length} bytes, schema ${DOSSIER_SCHEMA})`);
}

handIn();
