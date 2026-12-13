// main.ts — hands in Tide & Tackle: copies game/ and screenshots/ from this
// repository into /output (or $MAKEFUN_OUTPUT_DIR) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts. Node 22, standard library only.
// Run from the repository root: `node main.ts` (or with MAKEFUN_OUTPUT_DIR set).
// The dossier is built from the copied files, so it matches /output byte for byte,
// and both runs write identical bytes (sorted copy order, content-only dossier).
import * as fs from "node:fs";
import * as path from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

function copyTree(src: string, dst: string): void {
  fs.mkdirSync(dst, { recursive: true });
  const names = fs.readdirSync(src).sort();
  for (const name of names) {
    const from = path.join(src, name);
    const to = path.join(dst, name);
    const st = fs.statSync(from);
    if (st.isDirectory()) copyTree(from, to);
    else if (st.isFile()) fs.copyFileSync(from, to);
  }
}

async function main(): Promise<void> {
  const repoRoot = process.cwd();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  fs.mkdirSync(outDir, { recursive: true });
  copyTree(path.join(repoRoot, "game"), path.join(outDir, "game"));
  copyTree(path.join(repoRoot, "screenshots"), path.join(outDir, "screenshots"));
  const dossier = await buildDossier(outDir, { text_max_bytes: 163840 });
  fs.writeFileSync(path.join(outDir, "dossier.json"), dossier);
  console.log("wrote " + path.join(outDir, "dossier.json") + " (" + dossier.length + " bytes)");
}

await main();
