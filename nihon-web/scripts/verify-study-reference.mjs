import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

// Check the reference against the actual lessons and render both page variants
// with the real components. No requests or progress writes are needed.
const require = createRequire(import.meta.url);
const cache = new Map();
function load(filename) {
  if (cache.has(filename)) return cache.get(filename);
  // Vite's import.meta.env doesn't exist in CommonJS: an empty one gives the app's development defaults.
  const source = readFileSync(filename, 'utf8').replace(/import\.meta\.env/g, 'globalThis.__viteEnv');
  if (filename.endsWith('.json')) return JSON.parse(source);
  // Stylesheets only matter in the browser.
  if (filename.endsWith('.css')) return {};
  const compiled = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } }).outputText;
  const exports = {};
  cache.set(filename, exports);
  runInNewContext(compiled, {
    exports, localStorage: { getItem: () => null }, console, globalThis: { __viteEnv: {} },
    require: name => {
      if (!name.startsWith('.')) return require(name);
      const target = ['', '.ts', '.tsx'].map(extension => resolve(dirname(filename), `${name}${extension}`)).find(existsSync);
      assert.ok(target, `Missing local module ${name}`);
      return load(target);
    },
  });
  return exports;
}
const root = fileURLToPath(new URL('../', import.meta.url));
const { JAPANESE_STUDY_UNITS } = load(resolve(root, 'src/data/japaneseStudyUnits.ts'));
const { N5_LESSONS } = load(resolve(root, 'src/data/japaneseN5Lessons.ts'));
const unit = JAPANESE_STUDY_UNITS[0];
assert.equal(unit.id, 'japanese-n5-unit-1');
assert.equal(unit.lessons.map(l => l.number).join(','), '1,2,3,4,5,6');
const vocabularyCount = unit.lessons.reduce((sum, l) => sum + l.vocabulary.length, 0);
const grammarCount = unit.lessons.reduce((sum, l) => sum + l.grammar.length, 0);

const hello = ts.createSourceFile('hello.tsx', readFileSync(resolve(root, 'src/pages/JapaneseHelloLessonPage.tsx'), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let sourceGreetings;
function visit(node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(hello) === 'expressions') {
    sourceGreetings = node.initializer.elements.map(row => row.elements.map(value => value.text));
  }
  ts.forEachChild(node, visit);
}
visit(hello);
assert.equal(sourceGreetings.length, unit.lessons[0].vocabulary.length);
// The hello page teaches the same expressions as the hello lesson's vocabulary, in the same order.
assert.deepEqual(unit.lessons[0].vocabulary.map(word => word.japanese), sourceGreetings.map(([japanese]) => japanese));
const ids = new Set();
for (const lesson of unit.lessons) {
  const source = N5_LESSONS.find(l => l.id === lesson.id);
  assert.ok(source);
  assert.equal(lesson.title, source.title);
  assert.equal(lesson.href, `/lessons/japanese/${source.slug}`);
  for (const [japanese, romaji, meaning] of source.vocabulary) {
    const word = lesson.vocabulary.find(w => w.japanese === japanese);
    assert.ok(word);
    assert.deepEqual([word.romaji, word.meaning], [romaji, meaning]);
  }
  for (const item of [...lesson.vocabulary, ...lesson.grammar]) {
    assert.ok(!ids.has(item.id), `Duplicate reference ID ${item.id}`);
    ids.add(item.id);
    assert.equal(item.unitId, unit.id);
    assert.equal(item.lessonId, lesson.id);
  }
  for (const point of lesson.grammar) {
    assert.ok(point.pattern && point.explanation && point.examples.length);
    assert.ok(point.examples.every(e => e.japanese && e.romaji && e.meaning));
  }
}
// Saved flashcards are keyed by lesson id and word, so Unit 1's words must keep those ids.
assert.ok(ids.has('japanese-n5-unit-1-hello:おはよう') && ids.has('japanese-n5-unit-1-demonstratives:あれ'));

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { MemoryRouter } = require('react-router-dom');
const { LanguageProvider } = load(resolve(root, 'src/context/LanguageProvider.tsx'));
const { default: Page } = load(resolve(root, 'src/pages/StudyReferencePage.tsx'));
for (const kind of ['vocabulary', 'grammar']) {
  const html = renderToStaticMarkup(React.createElement(MemoryRouter, {},
    React.createElement(LanguageProvider, {}, React.createElement(Page, { kind, unit }))));
  assert.ok(html.includes(`Unit 1 ${kind}`));
  assert.equal((html.match(/<article/g) ?? []).length, kind === 'vocabulary' ? vocabularyCount : grammarCount);
  assert.equal((html.match(/aria-pressed=/g) ?? []).length, unit.lessons.filter(l => l[kind].length).length + 1 + (kind === 'vocabulary' ? 2 : 0));
  for (const lesson of unit.lessons.filter(l => l[kind].length)) assert.ok(html.includes(lesson.href));
}
console.log(`PASS: Unit 1's ${vocabularyCount} vocabulary entries and ${grammarCount} grammar points match the imported lessons and the hello page; unique IDs, lesson links, both rendered pages and filters.`);

const { kanjiStudyCards } = load(resolve(root, 'src/data/kanjiStudyCards.ts'));
const catalog = JSON.parse(readFileSync(resolve(root, '../shared/kanji.json'), 'utf8'));
const strokeData = JSON.parse(readFileSync(resolve(root, 'src/data/kanjiStrokes.json'), 'utf8'));
const kanaData = JSON.parse(readFileSync(resolve(root, 'src/data/kanaStrokes.json'), 'utf8'));
assert.equal(strokeData.revision, kanaData.revision);
assert.equal(strokeData.source, kanaData.source);
for (const item of catalog.kanji) {
  const hex = item.character.codePointAt(0).toString(16).padStart(5, '0');
  const svg = readFileSync(resolve(root, `public/kanjivg/${hex}.svg`), 'utf8');
  assert.ok(svg.includes(`kvg:element="${item.character}"`));
  const paths = [...svg.matchAll(/<path\s+id="[^"]+-s(\d+)"[^>]*?\sd="([^"]+)"/g)];
  assert.equal(paths.length, item.strokeCount);
  paths.forEach((path, index) => assert.equal(Number(path[1]), index + 1));
  assert.deepEqual(strokeData.paths[item.character], paths.map(path => path[2]));
}
for (const kind of ['meaning', 'reading', 'vocabulary']) {
  const cards = kanjiStudyCards(catalog.kanji.map(item => item.id), kind);
  assert.equal(cards.length, kind === 'meaning' ? catalog.kanji.length : catalog.vocabularyForms.length);
  assert.equal(new Set(cards.map(card => card.id)).size, cards.length);
  assert.ok(cards.every(card => card.front && card.back && card.audioText));
  assert.equal(kanjiStudyCards([], kind).length, 0);
}
assert.equal(kanjiStudyCards(['kanji-5b66'], 'reading')[0].back, 'がくせい');
console.log('PASS: exact KanjiVG stroke geometries/counts for every catalog Kanji, same Kana source revision, three shared flashcard modes, unique word cards and focused/empty decks.');
