// Entry program for post-x-promote-make-your-own-bounty-01.
//
// The entry itself is a single post on X that quotes (or links to)
// make.fun's make-your-own-bounty post, with a photo of its own and the
// entrant's play code in its text. This program does the one mechanical
// job the bounty asks of the repository: it hands POST.json — the file
// naming that post — to the grader by placing a copy in the output
// directory. The house reads the post and its counts straight from X;
// nothing written here influences the score.
//
// Node 22+, standard library only, no network access. When run outside
// the grading container, the two directories can be pointed elsewhere:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.env.MAKEFUN_BOT_DIR)
  : dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

const sourcePath = resolve(repoRoot, "POST.json");
const targetPath = resolve(outDir, "POST.json");

if (!existsSync(sourcePath)) {
  console.error(`missing POST.json at ${sourcePath}`);
  process.exit(1);
}

// Read the file first so a malformed entry fails loudly here instead of
// silently shipping a broken copy to the gate.
const raw = readFileSync(sourcePath, "utf8");
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  console.error("POST.json is not valid JSON");
  process.exit(1);
}
if (
  typeof parsed !== "object" ||
  parsed === null ||
  typeof (parsed as { url?: unknown }).url !== "string" ||
  (parsed as { url: string }).url.trim() === ""
) {
  console.error('POST.json must be an object with a non-empty string "url" field');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(targetPath, raw, "utf8");
console.log(`wrote ${targetPath}`);
