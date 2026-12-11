const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createWebModuleLoader } = require('../../nihon-web/scripts/webModules.cjs');
const vm = require('node:vm');
const ts = require('typescript');
const express = require('express');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

async function main() {
  const pool = new Pool({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT), user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, connectionTimeoutMillis: 5000 });
  const client = await pool.connect();
  const cache = new Map();
  // A relative import names `<file>.ts`, a folder's `index.ts`, or a `.json` file.
  const sourceFile = p => p.endsWith('.json') ? p : fs.existsSync(p + '.ts') ? p + '.ts' : path.join(p, 'index.ts');
  let server;
  function load(filename) {
    if (filename.endsWith('.json')) return JSON.parse(fs.readFileSync(filename, 'utf8'));
    if (cache.has(filename)) return cache.get(filename);
    const exports = {};
    cache.set(filename, exports);
    const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
    vm.runInNewContext(compiled, { exports, console, process, require: name => {
      if (name.endsWith('/config/db')) return { pool: {
        query: (...args) => client.query(...args),
        connect: async () => ({
          query: (sql, values) => client.query(sql === 'BEGIN' ? 'SAVEPOINT xp_award' : sql === 'COMMIT' ? 'RELEASE SAVEPOINT xp_award' : sql === 'ROLLBACK' ? 'ROLLBACK TO SAVEPOINT xp_award' : sql, values),
          release: () => {},
        }),
      } };
      if (name.endsWith('/services/achievement.service')) return { evaluateAchievements: async () => [] };
      return name.startsWith('.') ? load(sourceFile(path.resolve(path.dirname(filename), name))) : require(name);
    } });
    return exports;
  }
  const src = name => load(path.resolve(__dirname, '../src', name));
  try {
    await client.query('BEGIN');
    // Fixtures are connection-local temporary tables; no real users/progress are edited.
    await client.query("CREATE TEMP TABLE users (id INTEGER PRIMARY KEY, status TEXT DEFAULT 'active', role TEXT DEFAULT 'learner', token_version INTEGER NOT NULL DEFAULT 0, all_lessons_unlocked BOOLEAN DEFAULT FALSE)");
    // Streak days are recorded with every learning action; a temp copy keeps them off the real users table.
    await client.query('CREATE TEMP TABLE activity_days (LIKE public.activity_days INCLUDING ALL)');
    await client.query('INSERT INTO users (id) VALUES (1), (2)');
    await client.query('CREATE TEMP TABLE user_gamification (user_id INTEGER, xp INTEGER, updated_at TIMESTAMPTZ DEFAULT NOW(), current_streak INTEGER NOT NULL DEFAULT 0, longest_streak INTEGER NOT NULL DEFAULT 0, last_activity_at TIMESTAMPTZ)');
    await client.query('INSERT INTO user_gamification (user_id,xp) VALUES (1, 0), (2, 0)');
    await client.query('CREATE TEMP TABLE lesson_progress (user_id INTEGER, lesson_id VARCHAR(120), challenge_score INTEGER DEFAULT 0, updated_at TIMESTAMPTZ DEFAULT NOW(), PRIMARY KEY (user_id,lesson_id))');
    await client.query('CREATE TEMP TABLE xp_events (id SERIAL, user_id INTEGER, amount INTEGER, source TEXT, reference_id TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(user_id,source,reference_id))');
    // Rewards also write earned achievements and notifications (XP daily caps read xp_events.created_at).
    for (const table of ['user_achievements', 'notifications']) await client.query(`CREATE TEMP TABLE ${table} (LIKE public.${table} INCLUDING ALL)`);
    // Submitted assessments note wrong answers in the mistake notebook; a temporary copy keeps them off real data.
    await client.query('CREATE TEMP TABLE mistakes (LIKE public.mistakes INCLUDING ALL)');
    const migration = fs.readFileSync(path.resolve(__dirname, '../migrations/003_unit_assessments.sql'), 'utf8');
    await client.query(migration.replace('CREATE TABLE IF NOT EXISTS', 'CREATE TEMP TABLE'));
    // This script covers the access and grading flow with N5 Units 1–3; their content is validated by scripts/import-course.mjs.
    const UNITS = src('data/units.ts').UNITS.slice(0, 3);
    const UNIT_ASSESSMENTS = UNITS.map(unit => src('data/unit-assessments.ts').UNIT_ASSESSMENTS.find(item => item.id === unit.assessmentId));
    const { getUnitAccess, getUnitProgress } = src('services/unit.service.ts');
    const { canUserAccessLesson, LESSONS } = src('services/lesson.service.ts');
    assert.equal(UNITS.length, 3);
    assert.equal(UNIT_ASSESSMENTS.length, 3);
    const unit = UNITS[0];
    const assessment = UNIT_ASSESSMENTS[0];
    assert.equal(unit.lessonIds.length, 6);
    assert.equal(assessment.questions.length, 15);
    assert.equal(new Set(assessment.questions.map(q => q.id)).size, 15);
    assessment.questions.forEach(q => { assert.equal(new Set(q.options).size, 4); assert.ok(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4); });
    const fixture = { ...unit, id: 'test-dependent-unit', previousUnitId: unit.id, requiredLevel: 3 };
    for (const [level, previous, expectedReasons] of [[1, false, 2], [3, false, 1], [1, true, 1], [3, true, 0]]) {
      const access = getUnitAccess(fixture, level, new Set(previous ? [unit.id] : []));
      assert.equal(access.allowed, expectedReasons === 0); assert.equal(access.reasons.length, expectedReasons);
    }
    assert.equal(getUnitProgress(unit, new Set(unit.lessonIds.slice(0, 5)), new Set([assessment.id])).completed, false);
    process.env.JWT_SECRET = 'local-unit-assessment-test-only';
    const app = express(); app.use(express.json());
    app.use('/api/units', src('routes/unit.routes.ts').default);
    app.use('/api/lessons', src('routes/lesson.routes.ts').default);
    server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    const token = jwt.sign({ userId: 1 }, process.env.JWT_SECRET);
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    const request = async (url, body, auth = headers) => {
      const response = await fetch(`${base}/api${url}`, { method: body === undefined ? 'GET' : 'POST', headers: auth, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
      return { status: response.status, data: await response.json() };
    };
    const endpoint = `/units/${unit.id}/assessment`;
    const correct = assessment.questions.map(q => q.correctIndex);
    const answersFor = count => correct.map((answer, index) => index < count ? answer : (answer + 1) % 4);
    const post = count => request(endpoint, { assessmentId: assessment.id, answers: answersFor(count), userId: 2, score: 100 });
    assert.equal((await request('/units', undefined, {})).status, 401);
    assert.equal((await request(endpoint, undefined, {})).status, 401);
    assert.equal((await request(endpoint, { answers: correct }, {})).status, 401);
    let state = (await request('/units')).data.units[0];
    assert.equal(state.allowed, true); assert.equal(state.completedLessons, 0); assert.equal(state.completed, false);
    for (const lesson of LESSONS.filter(item => unit.lessonIds.includes(item.id))) assert.equal(state.lessons.find(l => l.id === lesson.id).allowed, (await canUserAccessLesson(1, lesson)).allowed);
    assert.equal((await request(`/lessons/${LESSONS[1].id}/complete`, { challengeScore: 100 })).status, 403);
    await client.query('UPDATE user_gamification SET xp=100 WHERE user_id=1');
    for (const id of unit.lessonIds.slice(0, 5)) await client.query('INSERT INTO lesson_progress (user_id,lesson_id) VALUES (1,$1)', [id]);
    state = (await request('/units')).data.units[0];
    assert.equal(state.completedLessons, 5); assert.equal(state.assessmentUnlocked, false);
    assert.equal((await request(endpoint)).status, 403); assert.equal((await post(15)).status, 403);
    await client.query('INSERT INTO lesson_progress (user_id,lesson_id) VALUES (1,$1)', [unit.lessonIds[5]]);
    state = (await request('/units')).data.units[0];
    assert.equal(state.assessmentUnlocked, true); assert.equal(state.completed, false);
    for (const lesson of LESSONS.filter(item => unit.lessonIds.includes(item.id))) assert.equal(state.lessons.find(l => l.id === lesson.id).allowed, (await canUserAccessLesson(1, lesson)).allowed);
    const publicAssessment = await request(endpoint);
    assert.equal(publicAssessment.status, 200);
    assert.ok(publicAssessment.data.questions.every(q => !('correctIndex' in q) && !('correct' in q)));
    for (const answers of [[], correct.slice(1), [...correct, 0], correct.map(() => null), correct.map(() => '0'), correct.map(() => 99)]) {
      assert.equal((await request(endpoint, { assessmentId: assessment.id, answers })).status, 400);
    }
    assert.equal((await request(endpoint, { assessmentId: 'invalid', answers: correct })).status, 400);
    assert.equal((await request('/units/does-not-exist/assessment')).status, 404);
    let result = await post(11);
    assert.equal(result.status, 200); assert.equal(result.data.correct, 11); assert.equal(result.data.wrong, 4); assert.equal(result.data.passed, false);
    assert.equal((await request('/units')).data.units[0].completed, false);
    result = await post(12);
    assert.equal(result.data.accuracy, 80); assert.equal(result.data.passed, true); assert.equal(result.data.unitCompleted, true);
    result = await post(0);
    assert.equal(result.data.passed, false); assert.equal(result.data.unitCompleted, true); assert.equal(result.data.bestScore, 80);
    await post(0); // Retrying the same submission has no extra progression effect.
    assert.equal((await request('/units')).data.units[0].completed, true);
    assert.equal((await request('/units', undefined, { ...headers, Authorization: `Bearer ${jwt.sign({ userId: 2 }, process.env.JWT_SECRET)}` })).data.units[0].completed, false);
    assert.equal((await client.query('SELECT count(*) FROM user_assessment_progress')).rows[0].count, '1');
    // Passing pays once however often it is retaken; any other XP (achievements) is in the XP log.
    assert.equal((await client.query("SELECT count(*) FROM xp_events WHERE user_id=1 AND source='assessment'")).rows[0].count, '1');
    const logged = Number((await client.query('SELECT COALESCE(SUM(amount), 0) AS xp FROM xp_events WHERE user_id=1')).rows[0].xp);
    assert.equal((await client.query('SELECT xp FROM user_gamification WHERE user_id=1')).rows[0].xp, 100 + logged);
    // Imported units need no XP level (requiredLevel 1; the level rule itself is checked with a fixture above):
    // completing Unit 1 is what opens Unit 2.
    assert.equal((await request('/units')).data.units[1].allowed, true, 'Completing Unit 1 opens Unit 2');
    await client.query('UPDATE user_gamification SET xp=700 WHERE user_id=1');
    assert.equal((await request('/units')).data.units[2].allowed, false, 'Enough XP cannot bypass Unit 2');
    await post(0);
    assert.equal((await request('/units')).data.units[1].allowed, true, 'Failed retake preserves Unit 2 access');

    // The web app reads its lessons from the shared course file (built into lazy per-level modules).
    const frontendLessons = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../shared/course/lessons.json'), 'utf8'));
    const references = createWebModuleLoader()(path.resolve(__dirname, '../../nihon-web/src/data/japaneseStudyUnits.ts'))
      .studyUnitsOf('N5', frontendLessons.filter(lesson => lesson.level === 'N5')).slice(0, 3);
    assert.equal(references.length, 3);
    for (const current of UNITS.slice(1)) {
      assert.equal(current.lessonIds.length, 6);
      assert.ok(!current.isPlaceholder);
      for (const [level, previous, allowed] of [[1, false, false], [11, false, false], [1, true, true], [11, true, true]]) {
        assert.equal(getUnitAccess(current, level, new Set(previous ? [current.previousUnitId] : [])).allowed, allowed);
      }
      const content = frontendLessons.filter(lesson => lesson.unitId === current.id);
      assert.equal(content.length, 6);
      assert.deepEqual(JSON.parse(JSON.stringify(content.map(l => l.id))), Array.from(current.lessonIds));
      assert.deepEqual(JSON.parse(JSON.stringify(content.map(l => l.lessonNumber))), [1,2,3,4,5,6]);
      const reference = references.find(item => item.id === current.id);
      assert.equal(reference.lessons.length, 6);
      for (const lesson of content) {
        const definition = LESSONS.find(item => item.id === lesson.id);
        assert.equal(definition.title, lesson.title);
        assert.equal(definition.slug, lesson.slug);
        // Same limits as the course importer (scripts/course-import/rules.mjs).
        assert.ok(lesson.practice.length >= 6 && lesson.practice.length <= 8, lesson.id);
        assert.ok(lesson.challenge.length >= 4 && lesson.challenge.length <= 5, lesson.id);
        for (const q of [...lesson.practice, ...lesson.challenge]) {
          assert.equal(q.options.length, 4);
          assert.equal(new Set(q.options).size, 4);
          assert.equal(q.options.filter(option => option === q.correct).length, 1);
          assert.ok(q.explanation.trim().length > 0);
        }
        const study = reference.lessons.find(item => item.id === lesson.id);
        assert.equal(study.vocabulary.length, lesson.vocabulary.length);
        assert.equal(study.grammar.length, lesson.grammar.length);
        study.vocabulary.forEach((word, i) => assert.equal(word.japanese, lesson.vocabulary[i][0]));
      }
      const exam = UNIT_ASSESSMENTS.find(item => item.id === current.assessmentId);
      assert.equal(exam.questions.length, 15);
      assert.equal(new Set(exam.questions.map(q => q.id)).size, 15);
      exam.questions.forEach(q => {
        assert.equal(q.options.length, 4);
        assert.equal(new Set(q.options).size, 4);
        assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
      });
      const examUrl = `/units/${current.id}/assessment`;
      assert.equal((await request(examUrl)).status, 403);
      // Neither a direct lesson URL nor a completion POST can skip prerequisites.
      for (let index = 0; index < current.lessonIds.length; index++) {
        const id = current.lessonIds[index];
        if (index + 1 < current.lessonIds.length) {
          const nextId = current.lessonIds[index + 1];
          assert.equal((await request(`/lessons/${nextId}/access`)).status, 403);
          assert.equal((await request(`/lessons/${nextId}/complete`, { challengeScore: 100 })).status, 403);
        }
        assert.equal((await request(`/lessons/${id}/access`)).status, 200);
        const before = Number((await client.query('SELECT xp FROM user_gamification WHERE user_id=1')).rows[0].xp);
        let completion = await request(`/lessons/${id}/complete`, { challengeScore: 100 });
        assert.equal(completion.status, 200);
        assert.equal(completion.data.reward.xpEarned, 75);
        const unlocked = completion.data.reward.achievements;
        const achievementXp = Number((await client.query("SELECT COALESCE(SUM(amount), 0) AS xp FROM xp_events WHERE user_id=1 AND source='achievement' AND reference_id = ANY($1)", [unlocked])).rows[0].xp);
        assert.equal(completion.data.completion.awarded, true);
        assert.equal(completion.data.challenge.awarded, true);
        completion = await request(`/lessons/${id}/complete`, { challengeScore: 100 });
        assert.equal(completion.data.completion.awarded, false);
        assert.equal(completion.data.challenge.awarded, false);
        // 75 lesson XP once, plus the achievements that lesson unlocked; the repeat pays nothing.
        assert.equal(completion.data.reward.xpEarned, 0);
        assert.equal(Number((await client.query('SELECT xp FROM user_gamification WHERE user_id=1')).rows[0].xp), before + 75 + achievementXp);
        const fresh = (await request('/units')).data.units.find(item => item.id === current.id);
        assert.equal(fresh.completedLessons, index + 1);
        assert.equal(fresh.assessmentUnlocked, index === 5);
        assert.equal(fresh.completed, false);
      }
      assert.equal((await request(examUrl)).status, 200);
      assert.ok((await request(examUrl)).data.questions.every(q => !('correctIndex' in q)));
      const examAnswers = count => exam.questions.map((q, i) => i < count ? q.correctIndex : (q.correctIndex + 1) % 4);
      const submit = count => request(examUrl, { assessmentId: exam.id, answers: examAnswers(count) });
      const xpBefore = Number((await client.query('SELECT xp FROM user_gamification WHERE user_id=1')).rows[0].xp);
      assert.equal((await submit(11)).data.unitCompleted, false);
      const pass = (await submit(12)).data;
      assert.equal(pass.unitCompleted, true);
      // Passing pays 100 XP once, plus any achievements it unlocked; the failed retake below adds nothing.
      assert.equal(pass.reward.xpEarned, 100);
      const passAchievementXp = Number((await client.query("SELECT COALESCE(SUM(amount), 0) AS xp FROM xp_events WHERE user_id=1 AND source='achievement' AND reference_id = ANY($1)", [pass.reward.achievements])).rows[0].xp);
      const failedRetake = (await submit(0)).data;
      assert.equal(failedRetake.passed, false);
      assert.equal(failedRetake.unitCompleted, true);
      assert.equal(failedRetake.bestScore, 80);
      assert.equal(Number((await client.query('SELECT xp FROM user_gamification WHERE user_id=1')).rows[0].xp), xpBefore + 100 + passAchievementXp);
      assert.equal((await request('/units')).data.units.find(item => item.id === current.id).completed, true);
    }
    assert.equal((await client.query('SELECT count(*) FROM lesson_progress WHERE user_id=1')).rows[0].count, '18');
    // Lesson XP exactly once per lesson (completion + perfect challenge), one pass reward per unit; the rest are achievements.
    const events = Object.fromEntries((await client.query('SELECT source, count(*)::int AS count FROM xp_events GROUP BY source')).rows.map(row => [row.source, row.count]));
    assert.deepEqual([events.lesson_completion + events.lesson_challenge, events.assessment], [24, 3]);
    assert.deepEqual(Object.keys(events).sort(), ['achievement', 'assessment', 'lesson_challenge', 'lesson_completion']);
    console.log('PASS: Unit 1 regression; three implemented units; 12 new lessons and their questions; reference parity; real lesson XP exactly once; sequential gates; all three 15-question assessments; 80% boundary; retained passes; user isolation.');

    if (process.argv.includes('--browser')) {
      const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
      const browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_EXECUTABLE || undefined });
      try {
        await client.query('TRUNCATE user_assessment_progress');
        await client.query('DELETE FROM lesson_progress WHERE user_id=1 AND lesson_id=$1', [unit.lessonIds[5]]);
        const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
        const errors = []; page.on('pageerror', error => errors.push(error.message));
        await page.addInitScript(token => { localStorage.setItem('token', token); }, token);
        // Frontend calls the real controllers using only the temporary test DB.
        await page.route('http://localhost:5000/api/**', async route => {
          const response = await route.fetch({ url: `${base}${new URL(route.request().url()).pathname}` });
          await route.fulfill({ response });
        });
        const web = process.env.TEST_BASE_URL || 'http://127.0.0.1:5181';
        await page.goto(`${web}/lessons?unit=${unit.id}`);
        await page.getByText('5 / 6 lessons completed', { exact: true }).waitFor();
        assert.equal(await page.locator('select option').count(), 3);
        assert.equal(await page.locator('select option:disabled').count(), 2);
        const assessmentCard = page.getByRole('region', { name: 'Unit 1 Assessment', exact: true });
        assert.ok(await assessmentCard.evaluate(element => element.getBoundingClientRect().top > document.querySelector('main .space-y-4 > button:last-child').getBoundingClientRect().bottom));
        await page.getByText('Complete all 6 Unit 1 lessons to unlock the final assessment.', { exact: true }).waitFor();
        assert.equal(await page.getByRole('link', { name: 'Start Unit 1 Assessment →', exact: true }).count(), 0);
        await page.goto(`${web}/quizzes/${unit.id}`);
        await page.getByRole('alert').waitFor(); assert.equal(await page.getByRole('radio').count(), 0);
        await client.query('INSERT INTO lesson_progress (user_id,lesson_id) VALUES (1,$1)', [unit.lessonIds[5]]);
        await page.goto(`${web}/quizzes`);
        await page.getByRole('region', { name: 'Unit 2 Assessment', exact: true }).waitFor();
        assert.equal(await page.getByText('Coming Soon', { exact: true }).count(), 0);
        await page.getByRole('link', { name: 'Start Unit 1 Assessment →', exact: true }).click();
        await page.getByRole('radio').first().waitFor();
        assert.equal(await page.getByRole('button', { name: 'Next →', exact: true }).isDisabled(), true);
        async function finish(count) {
          const choices = answersFor(count);
          for (let i = 0; i < choices.length; i++) {
            await page.getByText(`Question ${i + 1} / 15`, { exact: true }).waitFor();
            await page.getByRole('radio').nth(choices[i]).check();
            await page.getByRole('button', { name: i === choices.length - 1 ? 'Submit Assessment' : 'Next →', exact: true }).click();
          }
        }
        await finish(11);
        await page.getByRole('heading', { name: 'Assessment Not Passed', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Try Again', exact: true }).click();
        await finish(12);
        await page.getByRole('heading', { name: '✓ Unit 1 Assessment Passed', exact: true }).waitFor();
        await page.getByRole('link', { name: 'Back to Lessons', exact: true }).click();
        await page.getByText('✓ Unit 1 Complete', { exact: true }).waitFor();
        await page.reload(); await page.getByText('✓ Unit 1 Complete', { exact: true }).waitFor();
        await page.getByText('Best score: 12 / 15 · Accuracy: 80%', { exact: true }).waitFor();
        await page.getByRole('combobox', { name: 'Choose a unit' }).selectOption(UNITS[1].id);
        await page.getByRole('heading', { name: UNITS[1].title, exact: true }).waitFor();
        assert.equal(await page.getByRole('progressbar').count(), 1);
        assert.notEqual(await page.locator(`option[value="${UNITS[2].id}"]`).getAttribute('disabled'), null);
        await page.goto(`${web}/quizzes`);
        await page.getByRole('link', { name: 'Retake Assessment', exact: true }).click();
        // Reopening an assessment preserves its result until an explicit retake.
        await page.getByRole('button', { name: 'Retake Assessment', exact: true }).click();
        await finish(0);
        await page.getByText('✓ Unit 1 Complete — your earlier pass is still valid.', { exact: true }).waitFor();
        await page.setViewportSize({ width: 390, height: 844 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert.deepEqual(errors, []);
        // Exercise each new lesson through the real reusable lesson page and API.
        await client.query("DELETE FROM lesson_progress WHERE lesson_id LIKE 'japanese-n5-unit-2-%' OR lesson_id LIKE 'japanese-n5-unit-3-%'");
        for (const current of UNITS.slice(1)) {
          await page.goto(`${web}/lessons`);
          await page.getByRole('heading', { name: 'Choose a unit', exact: true }).waitFor();
          await page.getByRole('button', { name: new RegExp(current.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).click();
          for (const lessonId of current.lessonIds) {
            const content = frontendLessons.find(item => item.id === lessonId);
            await page.getByRole('button', { name: new RegExp(content.title) }).click();
            await page.getByText(`Unit ${current.number} • Lesson ${content.lessonNumber}`, { exact: true }).waitFor();
            for (let step = 0; step < 5; step++) await page.getByRole('button', { name: 'Continue →', exact: true }).click();
            assert.equal(await page.getByRole('button', { name: 'Complete practice', exact: true }).isDisabled(), true);
            for (let i = 0; i < content.practice.length; i++) {
              await page.locator('article').nth(i).getByRole('button', { name: content.practice[i].correct, exact: true }).click();
            }
            await page.getByRole('button', { name: 'Continue →', exact: true }).click();
            assert.equal(await page.getByRole('button', { name: 'Check my score', exact: true }).isDisabled(), true);
            for (let i = 0; i < content.challenge.length; i++) {
              await page.locator('article').nth(i).getByRole('button', { name: content.challenge[i].correct, exact: true }).click();
            }
            await page.getByRole('button', { name: 'Check my score', exact: true }).click();
            await page.getByRole('heading', { name: 'Lesson Complete!', exact: true }).waitFor();
            await page.getByRole('button', { name: 'Back to Lessons', exact: true }).click();
            assert.equal(new URL(page.url()).searchParams.get('unit'), current.id);
            await page.getByText(`${content.lessonNumber} / 6 lessons completed`, { exact: true }).waitFor();
          }
          await page.getByRole('link', { name: `Start Unit ${current.number} Assessment →`, exact: true }).click();
          const exam = UNIT_ASSESSMENTS.find(item => item.id === current.assessmentId);
          for (let i = 0; i < exam.questions.length; i++) {
            await page.getByRole('radio').nth(exam.questions[i].correctIndex).check();
            await page.getByRole('button', { name: i === 14 ? 'Submit Assessment' : 'Next →', exact: true }).click();
          }
          await page.getByRole('heading', { name: `✓ Unit ${current.number} Assessment Passed`, exact: true }).waitFor();
          await page.getByRole('link', { name: 'Back to Lessons', exact: true }).click();
          await page.reload();
          await page.getByText(`✓ Unit ${current.number} Complete`, { exact: true }).waitFor();
          for (const kind of ['vocabulary', 'grammar']) {
            await page.goto(`${web}/${kind}?unit=${current.id}`);
            await page.getByText(`Unit ${current.number} ${kind}`, { exact: true }).waitFor();
            assert.equal(await page.getByRole('button', { name: /^Lesson [1-6]$/ }).count(), 6);
            await page.getByRole('button', { name: 'Lesson 2', exact: true }).click();
            if (kind === 'vocabulary') {
              await page.getByRole('button', { name: 'Flashcards', exact: true }).click();
            }
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          }
        }
        assert.deepEqual(errors, []);
        console.log('PASS: all 12 new lessons completed in browser; assessment unlocks/pass/persistence; correct unit return links; Unit 2/3 vocabulary/grammar filters and flashcards; mobile overflow.');
        console.log('PASS: browser unit selector, 5/6 locked listing + direct URL, 6/6 unlock, required answers, 15-question fail/pass/retake flow, saved completion after refresh, mobile summary, no browser errors.');
      } finally { await browser.close(); }
    }
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await client.query('ROLLBACK'); client.release(); await pool.end();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
