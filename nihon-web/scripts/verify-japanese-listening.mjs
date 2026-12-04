// Japanese Listen & answer: the scripts (shared/course/japanese-listening.json), their voices (lib/japaneseVoices.ts)
// and the progress bar's line lengths (lib/japaneseListening.ts). Run with --experimental-strip-types.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { LISTENING_KINDS, SPEAKER_VOICES } from "../../shared/course/listening.ts";
import { LISTENING_KINDS as BUILD_KINDS, SPEAKER_VOICES as BUILD_VOICES, listeningErrors } from "../../scripts/course-import/listeningRules.mjs";
import { castSpeakers } from "../src/lib/englishVoices.ts";
import { japaneseLineWeightsOf } from "../src/lib/japaneseListening.ts";
import { castJapaneseSpeakers, japaneseVoiceKindOf, japaneseVoicesOf } from "../src/lib/japaneseVoices.ts";

const scripts = JSON.parse(readFileSync(new URL("../../shared/course/japanese-listening.json", import.meta.url), "utf8"));
const RUBY = /<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g;
const pair = [{ name: "Mai", voice: "female" }, { name: "Ken", voice: "male" }];
const EDGE_VOICES = [
  { name: "Microsoft Nanami Online (Natural) - Japanese (Japan)", lang: "ja-JP" },
  { name: "Microsoft Keita Online (Natural) - Japanese (Japan)", lang: "ja-JP" },
  { name: "Microsoft Ayumi - Japanese (Japan)", lang: "ja-JP" },
  { name: "Microsoft Sonia Online (Natural) - English (United Kingdom)", lang: "en-GB" },
];

test("the build checks kinds and voices against the shared lists", () => {
  assert.deepEqual(BUILD_KINDS, [...LISTENING_KINDS]);
  assert.deepEqual(BUILD_VOICES, [...SPEAKER_VOICES]);
});

test("every unit of N5 to N3 has a listening script", () => {
  for (const level of ["n5", "n4", "n3"]) {
    for (let unit = 1; unit <= 9; unit += 1) assert.ok(scripts.some(script => script.unitId === `japanese-${level}-unit-${unit}`), `${level} unit ${unit}`);
  }
});

test("every script passes the build's checks", () => {
  const unitIds = new Set(scripts.map(script => script.unitId));
  assert.deepEqual(scripts.flatMap(script => listeningErrors(script, unitIds)), []);
});

test("N4 and N3 lines have furigana on every kanji", () => {
  for (const script of scripts.filter(item => item.level !== "N5")) {
    for (const line of script.lines) assert.doesNotMatch(line.text.replace(RUBY, ""), /\p{Script=Han}/u, `${script.id}: ${line.text}`);
  }
});

test("Japanese voice names say whether they are women's or men's", () => {
  assert.equal(japaneseVoiceKindOf("Microsoft Nanami Online (Natural)"), "female");
  assert.equal(japaneseVoiceKindOf("Kyoko"), "female");
  assert.equal(japaneseVoiceKindOf("Microsoft Keita Online (Natural)"), "male");
  assert.equal(japaneseVoiceKindOf("Google 日本語"), null);
});

test("only Japanese voices are cast, neural ones first", () => {
  assert.deepEqual(japaneseVoicesOf(EDGE_VOICES).map(voice => voice.name.split(" ")[1]), ["Nanami", "Keita", "Ayumi"]);
});

test("a man and a woman get a man's and a woman's voice at their natural pitch", () => {
  const casting = castJapaneseSpeakers(pair, EDGE_VOICES);
  assert.match(casting.Mai.voiceName, /Nanami/);
  assert.match(casting.Ken.voiceName, /Keita/);
  assert.deepEqual([casting.Mai.pitch, casting.Ken.pitch], [1, 1]);
});

test("with one unnamed voice, two speakers share it but differ in pitch", () => {
  const casting = castJapaneseSpeakers(pair, [{ name: "Google 日本語", lang: "ja-JP" }]);
  assert.equal(casting.Mai.voiceName, casting.Ken.voiceName);
  assert.ok(casting.Mai.pitch > casting.Ken.pitch);
});

test("English scripts still get British voices only", () => {
  assert.match(castSpeakers(pair, EDGE_VOICES).Mai.voiceName, /Sonia/);
});

test("a line's share of the bar is its kana as read aloud, without spaces or punctuation", () => {
  const weights = japaneseLineWeightsOf([{ speaker: "A", text: "<ruby>今日<rt>きょう</rt></ruby>は、いい てんき。" }, { speaker: "B", text: "コーヒー！" }]);
  assert.deepEqual(weights, [9, 4]);
});
