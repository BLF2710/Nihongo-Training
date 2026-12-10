import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

// The English course is about 0.8 MB gzipped, and an English page works in one level or topic track at a time.
// The web build gives each level its own lazily loaded chunk; shared/course/english/lessons.json itself stays whole
// for the API, the importer and the scripts.
export const ENGLISH_LEVELS_MODULE = "virtual:english-course-levels";
const LEVEL_PREFIX = "virtual:english-course-level/";
const RESOLVED_PREFIX = "\0";

export class EnglishCourseFormatError extends Error {}

/** The lessons grouped by level, each group in file order; levels in the order they first appear. */
export function englishLessonsByLevel(lessons: unknown): Map<string, unknown[]> {
  if (!Array.isArray(lessons)) throw new EnglishCourseFormatError("english/lessons.json is not a list");
  const byLevel = new Map<string, unknown[]>();
  lessons.forEach((lesson: unknown, index) => {
    const level = typeof lesson === "object" && lesson !== null ? (lesson as Record<string, unknown>).level : undefined;
    if (typeof level !== "string" || !level) throw new EnglishCourseFormatError(`english/lessons.json item ${index} has no level`);
    byLevel.set(level, [...(byLevel.get(level) ?? []), lesson]);
  });
  return byLevel;
}

function levelLoadersModule(levels: string[]): string {
  const entries = levels.map(level => `  ${JSON.stringify(level)}: () => import(${JSON.stringify(LEVEL_PREFIX + level)}),`);
  return `export const ENGLISH_LEVEL_LOADERS = {\n${entries.join("\n")}\n};\n`;
}

export function englishCourseSplit(lessonsFile: string): Plugin {
  const read = () => englishLessonsByLevel(JSON.parse(readFileSync(lessonsFile, "utf8")));
  return {
    name: "english-course-split",
    enforce: "pre",
    resolveId(source) {
      return source === ENGLISH_LEVELS_MODULE || source.startsWith(LEVEL_PREFIX) ? RESOLVED_PREFIX + source : null;
    },
    load(id) {
      if (!id.startsWith(RESOLVED_PREFIX)) return null;
      const source = id.slice(RESOLVED_PREFIX.length);
      if (source === ENGLISH_LEVELS_MODULE) { this.addWatchFile(lessonsFile); return levelLoadersModule([...read().keys()]); }
      if (!source.startsWith(LEVEL_PREFIX)) return null;
      this.addWatchFile(lessonsFile);
      return `export default ${JSON.stringify(read().get(source.slice(LEVEL_PREFIX.length)) ?? [])};\n`;
    },
  };
}
