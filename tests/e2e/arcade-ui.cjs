// The English Arcade: the lobby starts on the learner's current level and fits one screen; Word Match is played by
// choosing a word and its meaning; Word Scramble can be typed, its hint is the Vietnamese meaning, and a finished game
// is recorded once. Against a fixture API.
//   node arcade-ui.cjs <baseUrl> <shotsDir>
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const { profileFixture } = require('./fixtures.cjs');
const [base, shots] = process.argv.slice(2);
const token = `test.${Buffer.from(JSON.stringify({ userId: 1 })).toString('base64url')}.fixture`;
const SCREEN = { width: 1366, height: 768 };

const pairs = [['introduce', 'to tell someone another person\'s name'], ['surname', 'your family name'], ['commute', 'to travel to work'],
  ['neighbour', 'a person who lives next to you'], ['borrow', 'to take something and give it back later'], ['queue', 'a line of people waiting']]
  .map(([word, definition], index) => ({ id: index + 1, word, definition, category: 'Meeting People', level: 'b1' }));
const scramble = { id: 1, wordLength: 7, scrambledLetters: ['E', 'M', 'U', 'T', 'O', 'C', 'M'], originalWord: 'commute', definition: 'to travel to work', hint: 'đi làm', category: 'Daily Life', level: 'b1' };

/** Fails when the element's bottom edge is below the screen. */
async function assertOnScreen(locator, what) {
  const box = await locator.boundingBox();
  assert.ok(box && box.y + box.height <= SCREEN.height, `${what} is below the screen (bottom at ${box && Math.round(box.y + box.height)})`);
}

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_EXECUTABLE });
  try {
    const context = await browser.newContext({ viewport: SCREEN });
    await context.addInitScript(t => {
      localStorage.setItem('token', t); localStorage.setItem('app_language', 'english'); localStorage.setItem('course_level_english', 'B1');
    }, token);
    const asked = [], recorded = [];
    await context.route('http://localhost:5000/api/**', route => {
      const url = new URL(route.request().url()), p = url.pathname.replace('/api', ''), json = data => route.fulfill({ json: data });
      if (p === '/site') return json({ registration_enabled: true, announcement: '', disabled: [] });
      if (p === '/profile/me') return json(profileFixture({ learning_language: 'english' }));
      if (p === '/english/games/match') { asked.push(['match', url.searchParams.get('level')]); return json({ pairs }); }
      if (p === '/english/games/scramble') { asked.push(['scramble', url.searchParams.get('level')]); return json({ questions: [scramble] }); }
      if (p === '/english/games/score') { recorded.push(route.request().postDataJSON()); return json({}); }
      return json({});
    });
    const page = await context.newPage();
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/arcade');

    // ---- the lobby: both games side by side, the learner's level chosen, and Start on screen
    const wordsFrom = page.getByLabel('Words from');
    assert.equal(await wordsFrom.inputValue(), 'b1', 'the current level is chosen');
    const options = await wordsFrom.locator('option').allInnerTexts();
    assert.equal(options[0], 'The whole course');
    assert.ok(options.includes('C1: Master the Details') && options.includes('IT & Technology'), options.join(' | '));
    assert.ok(await page.getByRole('radio', { name: /Word Match/ }).isChecked(), 'Word Match is the first choice');
    await assertOnScreen(page.getByRole('button', { name: /Start/ }), 'the Start button');
    await page.screenshot({ path: path.join(shots, 'arcade-lobby.png') });

    // ---- Word Match: that level's words; a right pair scores and stays shown as matched, a wrong one ends the combo
    await page.getByRole('radio', { name: '30 s' }).check({ force: true });
    await page.getByRole('button', { name: /Start/ }).click();
    await page.getByRole('button', { name: 'neighbour', exact: true }).waitFor({ timeout: 10000 });
    assert.deepEqual(asked.at(-1), ['match', 'b1']);
    await assertOnScreen(page.getByRole('region', { name: 'Meanings' }), 'the last meaning');
    await page.getByRole('button', { name: 'neighbour', exact: true }).click();
    await page.getByRole('button', { name: 'a person who lives next to you' }).click();
    await page.getByRole('button', { name: 'neighbour, matched' }).waitFor();
    assert.equal(await page.locator('dd').first().innerText(), '100', 'a first match is worth 100');
    await page.getByRole('button', { name: 'queue', exact: true }).click();
    await page.getByRole('button', { name: 'your family name' }).click();
    await page.getByText('Not a pair. Try again.').waitFor({ state: 'attached' });
    await page.screenshot({ path: path.join(shots, 'arcade-match.png') });
    await page.getByRole('button', { name: /Quit/ }).click();
    assert.equal(recorded.length, 0, 'a game left early is not recorded');

    // ---- Word Scramble on the IT track: the Vietnamese hint, typing the word, and the results
    await page.getByRole('radio', { name: /Word Scramble/ }).check({ force: true });
    await wordsFrom.selectOption('it');
    await page.getByRole('button', { name: /Start/ }).click();
    await page.getByText('to travel to work').waitFor({ timeout: 10000 });
    assert.deepEqual(asked.at(-1), ['scramble', 'it']);
    await page.getByRole('button', { name: 'Show the Vietnamese' }).click();
    assert.equal(await page.locator('[lang="vi"]', { hasText: 'đi làm' }).count(), 1, 'the Vietnamese meaning, marked as Vietnamese');
    await page.keyboard.type('comx');
    await page.keyboard.press('Backspace');
    assert.equal(await page.getByRole('group', { name: 'Your answer' }).getByRole('button').count(), 2, 'c, o and m placed, x has no tile, and Backspace took m back');
    await page.screenshot({ path: path.join(shots, 'arcade-scramble.png') });
    await page.keyboard.type('mmute');
    await page.getByRole('heading', { name: 'Every word done!' }).waitFor({ timeout: 5000 });
    assert.ok(await page.getByText('150 points').isVisible());
    await page.getByText('1 of 1 words spelled').waitFor();
    assert.equal(recorded.length, 1, 'the finished game is recorded once');
    assert.deepEqual([recorded[0].gameType, recorded[0].score, recorded[0].accuracy, recorded[0].difficulty], ['word_scramble', 150, 100, 'it']);
    await page.screenshot({ path: path.join(shots, 'arcade-results.png') });

    // ---- in the Vietnamese interface the Arcade's own words are Vietnamese; course names stay English
    await page.evaluate(() => localStorage.setItem('interfaceLocale', 'vi'));
    await page.goto(base + '/arcade');
    await page.getByText('Chọn trò chơi').waitFor();
    assert.ok(await page.getByRole('radio', { name: /Ghép từ/ }).count());
    await page.screenshot({ path: path.join(shots, 'arcade-lobby-vi.png') });

    // ---- on a phone the lobby still works
    await page.setViewportSize({ width: 375, height: 812 });
    await page.screenshot({ path: path.join(shots, 'arcade-lobby-phone.png'), fullPage: true });

    assert.deepEqual(errors, []);
    console.log('PASS: English Arcade — lobby on the learner\'s level (B1), fits 1366×768; Word Match asks for that level\'s words, scores a right pair (100) and keeps it shown, reports a wrong one, and quitting records nothing; Word Scramble on the IT track shows the Vietnamese hint, takes typed letters and Backspace, ends with the results (150 points) and records the game once; the lobby in Vietnamese; no page errors.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
