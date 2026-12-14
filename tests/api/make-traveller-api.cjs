// Builds traveller-api.cjs: the review-api harness (temp copies of every table, rolled back) plus the learner's
// traveller look (GET and PUT /api/traveller/look).
const fs = require('node:fs'), path = require('node:path');
const original = fs.readFileSync(path.join(__dirname, 'review-api.cjs'), 'utf8');
let head = original.slice(0, original.indexOf('    // ---- learner review'));
head = head.replace("// Unit review + question bank API", "// Traveller look API")
  .replace("app.use('/api/review', src('routes/review.routes.ts').default);",
    "app.use('/api/review', src('routes/review.routes.ts').default); app.use('/api/traveller', src('routes/traveller.routes.ts').default);")
  .replace("for (const name of ['admin', 'learner']) {", "for (const name of ['admin', 'learner', 'ben']) {");
for (const needle of ['routes/traveller.routes.ts', "'ben']"]) if (!head.includes(needle)) throw new Error('harness changed: ' + needle);

const tail = String.raw`    const L = 'learner';
    const DEFAULT = { clothes: 'plain', outfit: 'indigo', sash: 'red', skin: 'light', hair: 'black', hat: 'none', accessory: 'none', cheeks: 'plain' };
    const CHOSEN = { clothes: 'kimono', outfit: 'plum', sash: 'teal', skin: 'deep', hair: 'silver', hat: 'hachimaki', accessory: 'lantern', cheeks: 'rosy' };
    // A first lesson finished in a course, which unlocks that side's clothes and things.
    const finishFirstLesson = (username, course) => client.query("INSERT INTO lesson_progress (user_id, lesson_id, challenge_score) SELECT id, $2, 100 FROM users WHERE username = $1", [username, course + '-first-lesson']);
    const look = (as = L) => call('GET', '/traveller/look', { as });
    const dress = (body, as = L) => call('PUT', '/traveller/look', { as, body });
    for (const [method, url] of [['GET', '/traveller/look'], ['PUT', '/traveller/look']])
      assert.equal((await call(method, url, method === 'GET' ? {} : { body: CHOSEN })).status, 401, method + ' ' + url + ' needs sign-in');
    assert.deepEqual((await look()).data, DEFAULT, 'a new learner has the first look');
    const tooSoon = await dress(CHOSEN);
    assert.equal(tooSoon.status, 403, 'the kimono waits for the first Japanese lesson');
    assert.equal((await dress({ ...DEFAULT, clothes: 'rogue' })).status, 403, "the rogue's outfit waits for the first English lesson");
    await finishFirstLesson('learner_x1', 'japanese');
    const saved = await dress(CHOSEN);
    assert.equal(saved.status, 200, JSON.stringify(saved.data));
    assert.deepEqual(saved.data, CHOSEN);
    assert.deepEqual((await look()).data, CHOSEN, 'the look is kept');
    assert.deepEqual((await dress({ ...CHOSEN, hat: 'none' })).data.hat, 'none', 'a look can be changed again');
    assert.deepEqual((await look('ben')).data, DEFAULT, 'looks are per learner');
    for (const bad of [{ ...CHOSEN, outfit: 'rainbow' }, { ...CHOSEN, skin: undefined }, { ...CHOSEN, accessory: 7 }, { ...CHOSEN, cheeks: 'glitter' }, []])
      assert.equal((await dress(bad)).status, 400, 'refused: ' + JSON.stringify(bad));
    assert.deepEqual((await look()).data.outfit, 'plum', 'a refused look changes nothing');
    assert.equal((await dress({ ...CHOSEN, clothes: 'rogue' })).status, 403, "the rogue's outfit still waits for English");
    await finishFirstLesson('learner_x1', 'english');
    assert.equal((await dress({ ...CHOSEN, clothes: 'rogue' })).data.clothes, 'rogue', "the rogue's outfit after the first English lesson");
    await dress(CHOSEN);
    // Items unlocked by levelling up: the fox mask at Level 5 (700 XP), the silver sash at Silver rank (1000 XP).
    const setXp = xp => client.query("UPDATE user_gamification SET xp=$1 WHERE user_id=(SELECT id FROM users WHERE username='learner_x1')", [xp]);
    await setXp(0);
    const early = await dress({ ...CHOSEN, hat: 'kitsune' });
    assert.equal(early.status, 403, 'a locked item is refused: ' + JSON.stringify(early.data));
    assert.match(early.data.message, /hat/);
    assert.deepEqual((await look()).data.hat, 'hachimaki', 'a refused locked item changes nothing');
    await setXp(700);
    assert.equal((await dress({ ...CHOSEN, hat: 'kitsune' })).status, 200, 'unlocked at Level 5');
    assert.equal((await dress({ ...CHOSEN, hat: 'kitsune', sash: 'silver' })).status, 403, 'the silver sash waits for Silver rank');
    await setXp(1000);
    assert.deepEqual((await dress({ ...CHOSEN, hat: 'kitsune', sash: 'silver' })).data.sash, 'silver', 'unlocked at Silver rank');
    console.log('PASS: sign-in required; a new learner has the first look; a chosen look saved, kept and changed again; per learner; unknown or missing choices refused without changing anything; the kimono and the rogue outfit refused (403) until a first Japanese or English lesson; items still locked by level or rank refused until reached. Rolled back.');
  } finally { await queue.catch(() => {}); await client.query('ROLLBACK').catch(() => {}); client.release(); await new Promise(r => server ? server.close(r) : r()); await pool.end(); }
})().catch(error => { console.error(String(error.stack || error).slice(0, 1500)); process.exitCode = 1; });
`;
fs.mkdirSync(path.join(__dirname, 'generated'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'generated', 'traveller-api.cjs'), head + tail);
console.log('written');
