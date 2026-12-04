#!/usr/bin/env node
// Imports the English course (docs/curriculum/english/<level or track>/blueprint.ts, unit-<n>.ts, mock-exam.ts, readings.ts and listening.ts) into the
// site's data:
//
//   node --experimental-strip-types scripts/import-english-course.ts [--dry-run]    (npm run course:import-english)
//
// The whole course is rebuilt from its sources every time. Nothing is written unless every source passes
// (scripts/english-course/validate.ts); a unit goes live once its source is in.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ENGLISH_STAGES } from "../shared/course/english/schema.ts";
import { buildEnglishCourse } from "./english-course/build.ts";
import { buildMockExam, mockExamErrors } from "./english-course/mockExam.ts";
import type { MockExamSource } from "./english-course/mockExam.ts";
import { buildReadings, readingSourceErrors } from "./english-course/readings.ts";
import type { StageReadings } from "./english-course/readings.ts";
import { buildListening, listeningSourceErrors } from "./english-course/listening.ts";
import type { StageListening } from "./english-course/listening.ts";
import type { LevelBlueprint, UnitSource } from "./english-course/source.ts";

class EnglishSourceError extends Error {
  constructor(file: string, problem: string) { super(`${file}: ${problem}`); this.name = "EnglishSourceError"; }
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = join(root, "docs/curriculum/english");
const OUTPUT = {
  units: join(root, "shared/course/english/units.json"),
  lessons: join(root, "shared/course/english/lessons.json"),
  assessments: join(root, "nihon-api/src/data/imported-english-assessments.json"),   // answer keys stay on the server
  mockExams: join(root, "shared/course/english/mock-exams.json"),
  readings: join(root, "shared/course/english/readings.json"),
  listening: join(root, "shared/course/english/listening.json"),
};
const MOCK_EXAM_FILE = "mock-exam.ts";
const READINGS_FILE = "readings.ts";
const LISTENING_FILE = "listening.ts";
const UNIT_FILE = /^unit-\d+\.ts$/;

/** The export `name` of a source module; the sources are typed, so only its presence is checked here. */
async function exportOf<T>(file: string, name: string): Promise<T> {
  const module: Record<string, unknown> = await import(pathToFileURL(file).href);
  if (!(name in module)) throw new EnglishSourceError(file, `has no export "${name}"`);
  return module[name] as T;   // the module is TypeScript written against source.ts; buildEnglishCourse validates it
}

type Sources = { blueprints: LevelBlueprint[]; units: UnitSource[]; mockExams: { file: string; exam: MockExamSource; level: string }[]; readings: { file: string; stage: StageReadings; level: string }[]; listening: { file: string; stage: StageListening; level: string }[] };

async function readSources(): Promise<Sources> {
  const levels = ENGLISH_STAGES.map(level => ({ level, folder: join(sourceRoot, level.toLowerCase()) })).filter(({ folder }) => existsSync(folder));
  const blueprints = await Promise.all(levels.map(({ folder }) => exportOf<LevelBlueprint>(join(folder, "blueprint.ts"), "blueprint")));
  const unitFiles = levels.flatMap(({ folder }) => readdirSync(folder).filter(name => UNIT_FILE.test(name)).map(name => join(folder, name)));
  const units = await Promise.all(unitFiles.map(file => exportOf<UnitSource>(file, "unit")));
  const examFiles = levels.map(({ level, folder }) => ({ level, file: join(folder, MOCK_EXAM_FILE) })).filter(({ file }) => existsSync(file));
  const mockExams = await Promise.all(examFiles.map(async ({ level, file }) => ({ level, file, exam: await exportOf<MockExamSource>(file, "mockExam") })));
  const readingFiles = levels.map(({ level, folder }) => ({ level, file: join(folder, READINGS_FILE) })).filter(({ file }) => existsSync(file));
  const readings = await Promise.all(readingFiles.map(async ({ level, file }) => ({ level, file, stage: await exportOf<StageReadings>(file, "readings") })));
  const listeningFiles = levels.map(({ level, folder }) => ({ level, file: join(folder, LISTENING_FILE) })).filter(({ file }) => existsSync(file));
  const listening = await Promise.all(listeningFiles.map(async ({ level, file }) => ({ level, file, stage: await exportOf<StageListening>(file, "listening") })));
  return { blueprints, units, mockExams, readings, listening };
}

const writeJson = (path: string, data: unknown) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`); };

const { blueprints, units, mockExams, readings, listening } = await readSources();
const { course, errors: courseErrors } = buildEnglishCourse(blueprints, units);
const examErrors = mockExams.flatMap(({ level, file, exam }) => [
  ...(exam.level !== level ? [`${file}: the exam says ${exam.level}, but it is in the ${level} folder`] : []),
  ...mockExamErrors(exam, `${level} mock exam`),
]);
const readingErrors = readings.flatMap(({ level, file, stage }) => [
  ...(stage.level !== level ? [`${file}: the passages say ${stage.level}, but they are in the ${level} folder`] : []),
  ...readingSourceErrors(stage, course.units, `${level} readings`),
]);
const listeningErrors = listening.flatMap(({ level, file, stage }) => [
  ...(stage.level !== level ? [`${file}: the scripts say ${stage.level}, but they are in the ${level} folder`] : []),
  ...listeningSourceErrors(stage, course.units, `${level} listening`),
]);
const errors = [...courseErrors, ...examErrors, ...readingErrors, ...listeningErrors];
if (errors.length) {
  console.error(`Nothing imported. ${errors.length} problem(s):\n${errors.map(error => `  - ${error}`).join("\n")}`);
  process.exit(1);
}
const live = course.units.filter(unit => unit.published);
console.log(`English course: ${course.units.length} units planned, ${live.length} live (${live.map(unit => unit.id).join(", ") || "none"}), ${course.lessons.length} lessons.`);
console.log(`Mock exams: ${mockExams.map(({ level }) => level).join(", ") || "none"}.`);
const practiceReadings = readings.flatMap(({ stage }) => buildReadings(stage));
console.log(`Reading passages: ${practiceReadings.length} (${practiceReadings.filter(reading => reading.credit).length} real texts).`);
const practiceListening = listening.flatMap(({ stage }) => buildListening(stage));
console.log(`Listening scripts: ${practiceListening.length}.`);
if (process.argv.includes("--dry-run")) process.exit(0);
writeJson(OUTPUT.units, course.units);
writeJson(OUTPUT.lessons, course.lessons);
writeJson(OUTPUT.assessments, course.assessments);
writeJson(OUTPUT.mockExams, Object.fromEntries(mockExams.map(({ level, exam }) => [level, buildMockExam(exam)])));
writeJson(OUTPUT.readings, practiceReadings);
writeJson(OUTPUT.listening, practiceListening);
console.log("Written: shared/course/english/units.json, lessons.json, mock-exams.json, readings.json, listening.json and nihon-api/src/data/imported-english-assessments.json.");
