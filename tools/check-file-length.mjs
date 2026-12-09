// Checks the "small files" rule: code files must stay under a line limit.
// Run from the repository root:  node tools/check-file-length.mjs
// Exit code 1 if any file is over the hard limit.

import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const SOFT_LIMIT = 200; // aim to stay under this
const HARD_LIMIT = 300; // the check fails above this

const CODE_FOLDERS = ["app", "tools", "tests"];
const CODE_FILES = ["index.html"];
const CODE_EXTENSIONS = new Set([".js", ".mjs", ".css", ".html"]);
const SKIP_FOLDERS = new Set(["node_modules", "vendor"]);

function listCodeFiles(folder) {
  const found = [];
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) {
      if (!SKIP_FOLDERS.has(name)) found.push(...listCodeFiles(path));
    } else if (CODE_EXTENSIONS.has(extname(name))) {
      found.push(path);
    }
  }
  return found;
}

function countLines(path) {
  const text = readFileSync(path, "utf8");
  if (text.length === 0) return 0;
  return text.replace(/\n$/, "").split("\n").length;
}

const files = [
  ...CODE_FOLDERS.filter(existsSync).flatMap(listCodeFiles),
  ...CODE_FILES.filter(existsSync),
];

const tooLong = [];
const gettingLong = [];
for (const path of files) {
  const lines = countLines(path);
  if (lines > HARD_LIMIT) tooLong.push({ path, lines });
  else if (lines > SOFT_LIMIT) gettingLong.push({ path, lines });
}

for (const { path, lines } of gettingLong) {
  console.log(`getting long  ${lines} lines  ${path}`);
}
for (const { path, lines } of tooLong) {
  console.log(`TOO LONG      ${lines} lines  ${path}  (limit ${HARD_LIMIT})`);
}

console.log(
  `${files.length} files checked, ${gettingLong.length} over ${SOFT_LIMIT}, ${tooLong.length} over ${HARD_LIMIT}.`
);
process.exit(tooLong.length > 0 ? 1 : 0);
