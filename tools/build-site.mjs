// Builds the folder that is put on the web: only what a child's browser needs.
// The plan, the guides, the tools and the test pages stay out of it.
//
// Run from the repository root:  node tools/build-site.mjs
// The site is written to _site/ (which is not kept in git).

import { cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const OUT = "_site";
const PARTS = ["index.html", "app", "content", "assets"]; // everything the site loads
const LEAVE_OUT = new Set(["README.md", "demo.json", "schema.json", "app-lines.json"]); // for people and tools, not the site

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const part of PARTS) {
  cpSync(part, join(OUT, part), { recursive: true, filter: (path) => !LEAVE_OUT.has(basename(path)) });
}
writeFileSync(join(OUT, ".nojekyll"), ""); // tell GitHub Pages to serve the files as they are

function count(folder) {
  let files = 0;
  let bytes = 0;
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    const info = statSync(path);
    if (info.isDirectory()) {
      const inside = count(path);
      files += inside.files;
      bytes += inside.bytes;
    } else {
      files += 1;
      bytes += info.size;
    }
  }
  return { files, bytes };
}

const { files, bytes } = count(OUT);
console.log(`${OUT}/ built: ${files} files, ${(bytes / 1048576).toFixed(1)} MB.`);
