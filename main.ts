// FridayProof hand-in program (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files, no build
// step, every deal in its own data file. This program hands it in: it copies
// app/ and screenshots/ into the output directory and writes dossier.json,
// the summary the judge reads, with the vendored make.fun library.
// vendor/makefun-frontend.ts is the kit's copy, unchanged — the scorer
// rebuilds the dossier with its own copy and compares byte for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// It is deterministic: two runs write the same bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const dossierOptions = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copyIntoOutput() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
  const shots = join(repoRoot, "screenshots");
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, "screenshots"), { recursive: true });
  }
}

copyIntoOutput();
writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, dossierOptions),
);
