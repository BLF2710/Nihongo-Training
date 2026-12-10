// Loads the web app's TypeScript modules in Node, for tests that check the real course content (scripts/verify-*.mjs,
// tests/e2e/*-ui.cjs). Each file is transpiled to CommonJS; the build's virtual course modules
// (build-tools/courseLessonSplit.ts) are made from shared/course/lessons.json with the same functions the build uses.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');

const WEB_ROOT = path.resolve(__dirname, '..');
const nodeRequire = createRequire(path.join(WEB_ROOT, 'package.json'));
const ts = nodeRequire('typescript');

const resolveLocal = (from, name) => {
  const target = ['', '.ts', '.tsx'].map(extension => path.resolve(path.dirname(from), name + extension)).find(fs.existsSync);
  if (!target) throw new Error(`Missing local module ${name} (from ${from})`);
  return target;
};

/** The build's virtual course modules, as the Vite plugin makes them, with loaders that resolve at once. */
function virtualCourseModules(load) {
  const split = load(path.join(WEB_ROOT, 'build-tools/courseLessonSplit.ts'));
  const lessons = JSON.parse(fs.readFileSync(path.join(WEB_ROOT, '../shared/course/lessons.json'), 'utf8'));
  const { summariesByLevel, bodiesByUnit } = split.splitLessons(lessons);
  const loaders = byKey => Object.fromEntries([...byKey].map(([key, value]) => [key, async () => ({ default: value })]));
  return {
    'virtual:course-outline': { LESSON_OUTLINE: split.lessonOutline(lessons) },
    'virtual:course-lesson-summaries': { LESSON_SUMMARY_LOADERS: loaders(summariesByLevel) },
    'virtual:course-lesson-bodies': { LESSON_BODY_LOADERS: loaders(bodiesByUnit) },
  };
}

/** A `load(file)` that runs web modules (and what they import) in Node, each module once. */
function createWebModuleLoader() {
  const cache = new Map();
  let virtualModules;
  function load(file) {
    if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
    if (file.endsWith('.css')) return {};   // stylesheets only matter in the browser
    if (cache.has(file)) return cache.get(file);
    // Vite's import.meta.env doesn't exist in CommonJS: an empty one gives the app's development defaults.
    const source = fs.readFileSync(file, 'utf8').replace(/import\.meta\.env/g, 'globalThis.__viteEnv');
    // The file name tells TypeScript whether JSX is allowed (.tsx) or `<T>` is a type parameter (.ts).
    const compiled = ts.transpileModule(source, { fileName: file, compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
    } }).outputText;
    const exports = {};
    cache.set(file, exports);
    const requireFrom = name => {
      if (name.startsWith('virtual:')) return (virtualModules ??= virtualCourseModules(load))[name];
      return name.startsWith('.') ? load(resolveLocal(file, name)) : nodeRequire(name);
    };
    vm.runInNewContext(compiled, {
      exports, console, require: requireFrom, globalThis: { __viteEnv: {} },
      localStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
    });
    return exports;
  }
  return load;
}

module.exports = { WEB_ROOT, createWebModuleLoader };
