// The English study pages read the English course one level at a time (data/englishCourse.ts): each page shows its own
// level, a lesson and a flashcard from another level still load, and nothing throws. Against a fixture API.
//   node english-study-ui.cjs <baseUrl> <shotsDir>
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const { profileFixture } = require('./fixtures.cjs');
const lessons = require('../../shared/course/english/lessons.json');
const [base, shots] = process.argv.slice(2);
const token = `test.${Buffer.from(JSON.stringify({ userId: 1 })).toString('base64url')}.fixture`;
const SCREEN = { width: 1366, height: 768 };

const firstLessonOf = level => lessons.find(lesson => lesson.level === level && !lesson.isReview);
const b1 = firstLessonOf('B1'), c1 = firstLessonOf('C1');
const c1Word = c1.vocabulary[0].word;
const intervals = { 1: 1, 2: 1, 3: 3, 4: 7 };
const dueCard = { itemType: 'vocabulary', itemId: `${c1.id}:${c1Word}`, isNew: true, repetitions: 0, lapses: 0, intervals };

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_EXECUTABLE });
  try {
    const context = await browser.newContext({ viewport: SCREEN });
    await context.addInitScript(t => {
      localStorage.setItem('token', t); localStorage.setItem('app_language', 'english');
      if (!localStorage.getItem('course_level_english')) localStorage.setItem('course_level_english', 'B1');
    }, token);
    await context.route('http://localhost:5000/api/**', route => {
      const p = new URL(route.request().url()).pathname.replace('/api', ''), json = data => route.fulfill({ json: data });
      if (p === '/site') return json({ registration_enabled: true, announcement: '', disabled: [] });
      if (p === '/profile/me') return json(profileFixture({ learning_language: 'english' }));
      if (p === '/units') return json({ units: [] });
      if (p === '/srs/queue') return json({ cards: [dueCard], newLimit: 20 });
      return json({});
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    await page.goto(`${base}/english/vocabulary`);
    await page.getByText(/words and phrases from your B1 lessons/).waitFor();
    await page.getByText(b1.vocabulary[0].word, { exact: true }).first().waitFor();
    await page.screenshot({ path: path.join(shots, 'english-vocabulary-b1.png') });

    await page.goto(`${base}/english/grammar/summary`);
    await page.getByText(/grammar points of B1/).waitFor();
    await page.goto(`${base}/english/reading`);
    await page.getByRole('heading', { name: /Reading/ }).first().waitFor();

    // Another level: the page loads that level's lessons instead.
    await page.evaluate(() => localStorage.setItem('course_level_english', 'C1'));
    await page.goto(`${base}/english/vocabulary`);
    await page.getByText(/words and phrases from your C1 lessons/).waitFor();
    await page.getByText(c1Word, { exact: true }).first().waitFor();
    await page.evaluate(() => localStorage.setItem('course_level_english', 'B1'));

    // A lesson of a level other than the chosen one.
    await page.goto(`${base}/lessons/english/${c1.slug}`);
    await page.getByText(c1.title).first().waitFor();
    assert.equal(await page.getByText('Lesson not found').count(), 0, 'the C1 lesson is found while B1 is chosen');
    await page.screenshot({ path: path.join(shots, 'english-lesson-c1.png') });

    // A due card from C1 while B1 is chosen: its level is loaded for the card.
    await page.goto(`${base}/english/flashcards`);
    await page.getByText(c1Word, { exact: true }).first().waitFor();
    await page.screenshot({ path: path.join(shots, 'english-flashcards.png') });

    assert.deepEqual(errors, []);
    console.log('english-study-ui: ok');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
