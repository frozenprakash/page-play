// Downloads the shared picture set (Noto Emoji drawings, Apache 2.0) into
// assets/shared/pictures/ under simple names, and writes pictures.json.
// Run from the repository root:  node tools/fetch-pictures.mjs
// Add a picture by adding "name": "unicode-code" to tools/picture-sources.json.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";

const OUT = "assets/shared/pictures";
const { source, pictures } = JSON.parse(readFileSync("tools/picture-sources.json", "utf8"));

mkdirSync(OUT, { recursive: true });
const failed = [];
let fetched = 0;

for (const [name, code] of Object.entries(pictures)) {
  const file = `${OUT}/${name}.svg`;
  if (existsSync(file)) continue;
  const response = await fetch(source.replace("{code}", code));
  const text = response.ok ? await response.text() : "";
  if (!text.includes("<svg")) {
    failed.push(`${name} (${code})`);
    continue;
  }
  writeFileSync(file, text);
  fetched += 1;
}

const names = Object.keys(pictures).filter((name) => existsSync(`${OUT}/${name}.svg`)).sort();
writeFileSync(`${OUT}/pictures.json`, JSON.stringify({ names }, null, 2) + "\n");

console.log(`${fetched} downloaded, ${names.length} pictures in ${OUT}.`);
if (failed.length > 0) {
  console.log(`Could not download: ${failed.join(", ")}`);
  process.exit(1);
}
