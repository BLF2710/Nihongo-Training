#!/usr/bin/env node
// Builds the Japanese Listen & answer scripts from docs/curriculum/<level>/listening.cjs into
// shared/course/japanese-listening.json, which the site reads.
//
//   node scripts/import-japanese-listening.mjs [--dry-run]
//
// A source script is { unit, key, title, kind, setting, speakers: [[name, "female" | "male"]], lines: [[speaker,
// Japanese with furigana shorthand, English]], questions, summary }: questions as in a review lesson's reading
// (scripts/course-import/author.cjs), except "find the sentence". Nothing is written unless every script passes.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { listeningErrors, listeningIdOf } from "./course-import/listeningRules.mjs";

const require = createRequire(import.meta.url);
const { finishedListening } = require("./course-import/author.cjs");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const LEVELS = ["N5", "N4", "N3"];
const OUTPUT = join(root, "shared/course/japanese-listening.json");
const isDryRun = process.argv.includes("--dry-run");

/** Units on the site: the imported ones and the hand-written N5 units (nihon-web/src/data/japaneseN5Lessons.ts and
 *  japaneseN5Units23.ts, which numbers its units instead of writing their ids). */
function siteUnitIds() {
  const lessons = JSON.parse(readFileSync(join(root, "shared/course/lessons.json"), "utf8"));
  const read = name => readFileSync(join(root, "nihon-web/src/data", name), "utf8");
  const unit1 = [...read("japaneseN5Lessons.ts").matchAll(/"(japanese-n5-unit-\d+)-[a-z0-9-]+"/g)].map(match => match[1]);
  const units23 = [...read("japaneseN5Units23.ts").matchAll(/"unitNumber": (\d+)/g)].map(match => `japanese-n5-unit-${match[1]}`);
  return new Set([...lessons.map(lesson => lesson.unitId), ...unit1, ...units23]);
}

function build(level, source) {
  const unitId = `japanese-${level.toLowerCase()}-unit-${source.unit}`;
  const { unit, key, speakers, ...content } = source;
  const finished = finishedListening(level, unit, content);
  return {
    id: listeningIdOf(unitId, key), unitId, level, title: finished.title, kind: finished.kind, setting: finished.setting,
    speakers: speakers.map(([name, voice]) => ({ name, voice })), lines: finished.lines, questions: finished.questions, summary: finished.summary,
  };
}

const unitIds = siteUnitIds();
const scripts = [], errors = [];
for (const level of LEVELS) {
  const file = join(root, "docs/curriculum", level.toLowerCase(), "listening.cjs");
  if (!existsSync(file)) continue;
  for (const source of require(file)) {
    try {
      const script = build(level, source);
      errors.push(...listeningErrors(script, unitIds));
      scripts.push(script);
    } catch (error) {
      errors.push(`${level} unit ${source.unit} "${source.key}": ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
const ids = scripts.map(script => script.id);
for (const id of new Set(ids.filter((id, index) => ids.indexOf(id) !== index))) errors.push(`${id}: two scripts have this id`);

if (errors.length) {
  console.error(`${errors.length} problem(s); nothing was written:\n${errors.map(error => `  - ${error}`).join("\n")}`);
  process.exit(1);
}
const byLevel = LEVELS.map(level => scripts.filter(script => script.level === level).length).join(" / ");
if (isDryRun) console.log(`Dry run: ${scripts.length} scripts passed (${LEVELS.join(" / ")}: ${byLevel}); nothing was written.`);
else {
  writeFileSync(OUTPUT, `${JSON.stringify(scripts, null, 2)}\n`);
  console.log(`Wrote ${scripts.length} scripts (${LEVELS.join(" / ")}: ${byLevel}) to shared/course/japanese-listening.json.`);
}
