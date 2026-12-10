// Checks every book and page file under content/ against the rules in
// docs/CONTENT-GUIDE.md and each engine's schema.json.
// Run from the repository root:  node tools/check-content.mjs
// To check one chapter only:      node tools/check-content.mjs --book cbse/grade-2/maths --only chapter-04

import { readFileSync, existsSync } from "node:fs";
import { check } from "./lib/schema.js";
import { makeItemChecker } from "./lib/items.js";
import { makeRoundRules } from "./lib/round-rules.js";

const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const pictures = new Set(readJson("assets/shared/pictures/pictures.json").names);
const checkItem = makeItemChecker(pictures);
const ROUND_RULES = makeRoundRules(pictures);
const schemas = new Map();
const problems = [];
let pageCount = 0;
const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
const only = option("--only"); // a chapter folder name
const onlyBook = option("--book"); // a book id, such as cbse/grade-2/maths

function engineSchema(engine) {
  if (!schemas.has(engine)) {
    const path = `app/activities/${engine}/schema.json`;
    schemas.set(engine, existsSync(path) ? readJson(path) : null);
  }
  return schemas.get(engine);
}

function needText(page, field, where) {
  if (typeof page[field] !== "string" || !page[field].trim()) problems.push(`${where}: "${field}" is missing`);
}

function checkStep(step, where) {
  const schema = engineSchema(step.engine);
  if (!schema) return problems.push(`${where}: no engine called "${step.engine}"`);
  const rounds = step.data?.rounds;
  if (!Array.isArray(rounds) || rounds.length === 0) return problems.push(`${where}: has no rounds`);
  if (!step.say && !rounds[0].say) problems.push(`${where}: the first round needs a "say"`);
  rounds.forEach((round, i) => {
    const at = `${where} round ${i + 1}`;
    const found = check(round, schema, at, checkItem);
    problems.push(...found);
    if (found.length === 0) {
      for (const text of ROUND_RULES[step.engine]?.(round) || []) problems.push(`${at}: ${text}`);
    }
  });
}

function checkPage(path, number) {
  if (!existsSync(path)) return problems.push(`${path}: file is missing`);
  let page;
  try {
    page = readJson(path);
  } catch (error) {
    return problems.push(`${path}: not valid JSON (${error.message})`);
  }
  pageCount += 1;
  if (page.page !== number) problems.push(`${path}: "page" should be ${number}`);
  needText(page, "title", path);
  if (!pictures.has(page.picture)) problems.push(`${path}: no picture called "${page.picture}"`);

  if (page.kind === "activity") {
    if (!Array.isArray(page.steps) || page.steps.length < 1 || page.steps.length > 3) {
      return problems.push(`${path}: an activity needs 1 to 3 steps`);
    }
    page.steps.forEach((step, i) => checkStep(step, `${path} step ${i + 1}`));
  } else if (page.kind === "listen") {
    needText(page, "say", path);
    if (!Array.isArray(page.talk) || page.talk.length === 0) problems.push(`${path}: "talk" needs at least one line`);
  } else if (page.kind === "together") {
    needText(page, "say", path);
    if (!Array.isArray(page.do) || page.do.length === 0) problems.push(`${path}: "do" needs at least one step`);
  } else {
    problems.push(`${path}: kind "${page.kind}" is unknown`);
  }
}

function checkBook(bookId) {
  const folder = `content/${bookId}`;
  const book = readJson(`${folder}/book.json`);
  let expected = book.firstPage;
  for (const chapter of book.chapters) {
    const [from, to] = chapter.pages;
    if (from !== expected) problems.push(`${folder}: ${chapter.folder} should start at page ${expected}`);
    expected = to + 1;
    if (only && chapter.folder !== only) continue;
    for (let page = from; page <= Math.min(to, book.lastPage); page += 1) {
      checkPage(`${folder}/${chapter.folder}/page-${String(page).padStart(3, "0")}.json`, page);
    }
  }
  if (expected - 1 < book.lastPage) problems.push(`${folder}: lastPage is beyond the last chapter`);
}

for (const bookId of readJson("content/library.json").books) {
  if (!onlyBook || bookId === onlyBook) checkBook(bookId);
}

for (const line of problems) console.log(line);
console.log(`${pageCount} pages checked, ${problems.length} problems.`);
process.exit(problems.length > 0 ? 1 : 0);
