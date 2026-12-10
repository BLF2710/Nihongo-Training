// Source for the N2 blueprint. Run: node docs/curriculum/n2/sources/blueprint.cjs
// Writes docs/curriculum/blueprint-n2.json. Lesson ids are fixed once issued: change titles freely, never ids.
// A lesson is [slug, title, title_jp, [grammar], [kanji]]; the sixth lesson of each unit is its review.
// Kanji: the most common ones N5–N3 left out (田, 私, 内, 合, 取…), then the rest of the old JLPT 2 list, grouped by
// theme into sixes.
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../../../..");
const FIRST_SEQUENCE = 28; // N5 holds sequences 1–9, N4 10–18, N3 19–27.

const units = [
  ["Change & Progress", "へんかと すすみかた", "Say what happens straight after something else, how one change follows another, and when things turned.",
    ["I can say I will do something as soon as something else happens.", "I can say something happened no sooner than something else did.", "I can say something changes along with something else.", "I can say a change keeps going in one direction.", "I can name the event that changed things."], [
    ["as-soon-as", "As Soon As It's Ready", "〜しだい", ["V-stem + 次第 (as soon as)", "V-る か V-ない かの うちに (the instant)"], ["私", "娘", "孫", "児", "童", "祖"]],
    ["no-sooner", "No Sooner Had It Started", "〜かと おもうと", ["V-た かと 思うと / 思ったら", "V-る が 早いか (literary, recognise)"], ["化", "消", "流", "浮", "散", "更"]],
    ["along-with", "Along With the Years", "〜に つれて・〜と ともに", ["V-る / N に つれて・に したがって", "N / V-る と ともに", "N に ともなって"], ["仲", "互", "信", "合", "和", "好"]],
    ["more-and-more", "More and More", "〜いっぽうだ・〜つつ ある", ["V-る 一方だ (keeps getting)", "V-stem + つつ ある (is in the process of)"], ["活", "満", "程", "積", "緒", "欲"]],
    ["turning-point", "The Turning Point", "〜を きっかけに", ["N を きっかけに / が きっかけで", "N を 境に (from that point on)"], ["状", "易", "難", "非", "否", "良"]],
    ["review", "Unit 1 Review", "ユニット1の ふくしゅう", [], []],
  ]],
  ["Conditions & Assumptions", "じょうけんと かてい", "Imagine what would follow if something were true, set conditions, and say what holds whatever happens.",
    ["I can say what would follow if something were true.", "I can say something holds as long as, or unless, a condition is met.", "I can say even if something happens, it changes nothing.", "I can say a result depends on something.", "I can say something only happens once a condition is met."], [
    ["supposing", "Supposing That…", "〜と したら・〜と すれば", ["plain form + と したら / と すれば / と すると", "仮に 〜と しても (even supposing)"], ["内", "所", "居", "元", "列", "囲"]],
    ["unless", "Unless It Rains", "〜ない かぎり", ["V-ない かぎり (unless)", "〜かぎり (as long as) / 〜かぎりでは (as far as)"], ["得", "収", "支", "備", "具", "余"]],
    ["even-if", "Even If I Hurry", "〜た ところで", ["V-た ところで (it is no use even if)", "〜たって / 〜だって (casual: even if)"], ["取", "拾", "探", "捕", "抱", "招"]],
    ["depending-on", "It Depends on You", "〜しだいだ・〜に よっては", ["N 次第だ / N 次第で (depends on)", "N に よっては (in some cases)"], ["位", "置", "横", "側", "底", "向"]],
    ["only-once", "Not Until You Try", "〜て はじめて", ["V-て はじめて (only after)", "V-ない ことには (unless … first)"], ["感", "念", "息", "笑", "忙", "慣"]],
    ["review", "Unit 2 Review", "ユニット2の ふくしゅう", [], []],
  ]],
  ["Reasons & Feelings", "りゆうと きもち", "Give reasons with feeling: now that, because of one unlucky thing, as you would expect, out of too much, and what you cannot help doing.",
    ["I can say what I must do now that something is the case.", "I can say one small thing caused a bad result.", "I can say something is as good as you would expect.", "I can say someone did something out of too much feeling.", "I can say I cannot help doing something."], [
    ["now-that", "Now That You're Here", "〜いじょう・〜からには", ["plain form + 以上(は) (now that, since)", "plain form + からには / 上は"], ["労", "勤", "役", "課", "管", "委"]],
    ["just-because", "Just Because I Said It", "〜ばかりに・〜だけに", ["plain form + ばかりに (just because, sadly)", "plain form + だけに (all the more because)"], ["喜", "悲", "苦", "困", "怖", "恥"]],
    ["as-expected", "Just What You'd Expect", "〜だけ あって", ["N / plain form + だけ あって (as you would expect)", "〜だけの ことは ある"], ["偉", "賛", "許", "適", "精", "勇"]],
    ["too-much", "Out of Worry", "〜あまり", ["N の / V-た あまり (out of too much)", "あまりの N に (so … that)"], ["鼻", "髪", "背", "胃", "血", "皮"]],
    ["cant-help", "I Couldn't Help Laughing", "〜ずには いられない", ["V-ない stem + ずには いられない", "V-ない ではいられない"], ["吸", "吹", "毒", "効", "軽", "副"]],
    ["review", "Unit 3 Review", "ユニット3の ふくしゅう", [], []],
  ]],
  ["Degree & Limits", "ていどと げんど", "Say something is merely or exactly so, that a feeling is unbearable, not only one thing but more, far from it, and where limits lie.",
    ["I can say something is no more than, or nothing other than, something.", "I can say a feeling is unbearable.", "I can say \"not only … but also\" in a formal way.", "I can say something is far from the case.", "I can say \"only in this case\" and \"not only in this case\"."], [
    ["merely", "It's Merely a Rumour", "〜に すぎない", ["N / plain form + に すぎない (merely)", "N に ほかならない (nothing other than)"], ["件", "処", "偶", "突", "雑", "極"]],
    ["unbearably", "I Miss Him So Much", "〜て たまらない", ["V-て / adj-くて たまらない", "〜て ならない / 〜て しょうがない"], ["牛", "馬", "猫", "羽", "毛", "鳴"]],
    ["not-only", "Not Only Cheap", "〜ばかりか・〜のみならず", ["plain form + ばかりか (not only)", "N / plain form + のみならず (formal)"], ["米", "麦", "菜", "塩", "粉", "酒"]],
    ["far-from", "Far From Relaxing", "〜どころか", ["N / plain form + どころか (far from)", "N / V-る どころでは ない (in no state to)"], ["資", "財", "貨", "貯", "栄", "富"]],
    ["only-this-time", "Only This Time", "〜に かぎって・〜に かぎらず", ["N に 限って (only, just when)", "N に 限らず (not only)"], ["昔", "末", "暮", "刻", "久", "再"]],
    ["review", "Unit 4 Review", "ユニット4の ふくしゅう", [], []],
  ]],
  ["Viewpoints & Standards", "たちばと きじゅん", "Judge from a point of view, compare against what you would expect, base work on sources, set conditions aside, and respond to demand.",
    ["I can judge something from a point of view.", "I can say something is surprising for what it is.", "I can say what something is based on.", "I can say something holds regardless of differences.", "I can say something changes in response to something."], [
    ["judging-from", "Judging From the Look of It", "〜から いうと・〜から して", ["N から 言うと / から 見ると (from the point of view of)", "N から して (judging from; even)"], ["科", "械", "機", "術", "構", "型"]],
    ["for-a", "Good, for a Beginner", "〜に しては・〜わりに", ["N / plain form + に しては (for)", "N の / plain form + わりに (considering)"], ["師", "徒", "才", "曲", "形", "黄"]],
    ["based-on", "Based on a True Story", "〜に もとづいて", ["N に 基づいて / に 基づく N", "N を もとに (して) / N に 沿って"], ["録", "訓", "識", "覚", "談", "訪"]],
    ["regardless", "Regardless of Age", "〜を とわず", ["N を 問わず (regardless of)", "N に かかわらず / N も かまわず"], ["競", "陸", "勢", "順", "券", "改"]],
    ["in-response", "In Response to Your Request", "〜に おうじて", ["N に 応じて (according to)", "N に こたえて (in response to a wish)"], ["権", "制", "判", "官", "臣", "省"]],
    ["review", "Unit 5 Review", "ユニット5の ふくしゅう", [], []],
  ]],
  ["Tendencies & Risks", "けいこうと きけん", "Say what tends to happen, warn of risks, decline politely, say there is no other way, and describe things as if they were something else.",
    ["I can say something tends to happen.", "I can warn that something could cause harm.", "I can say politely that I cannot do something.", "I can say I have no choice but to do something.", "I can describe something as if it were about to happen."], [
    ["tend-to", "We Tend to Forget", "〜がちだ", ["N / V-stem + がちだ (tend to)", "〜傾向が ある (there is a tendency)"], ["氷", "湯", "浴", "清", "浅", "深"]],
    ["risk-of", "There's a Risk of Fire", "〜おそれが ある・〜かねない", ["N の / V-る おそれが ある (formal risk)", "V-stem + かねない (could well)"], ["炭", "油", "灯", "焼", "照", "煙"]],
    ["unable-to", "I'm Afraid We Can't", "〜かねる・〜ようが ない", ["V-stem + かねる (polite: cannot)", "V-stem + ようが ない (there is no way to)"], ["荷", "庫", "材", "包", "帯", "衣"]],
    ["no-choice", "We Had No Choice", "〜ざるを えない", ["V-ない stem + ざるを 得ない (する → せざるを 得ない)", "V-る ほか(は) ない / より ほか ない"], ["軍", "兵", "争", "破", "倒", "殺"]],
    ["as-if", "As If About to Cry", "〜んばかりに・〜かのようだ", ["V-ない stem + んばかりに (as if about to)", "plain form + かのようだ / かのように (as if)"], ["演", "舞", "芸", "章", "刊", "刷"]],
    ["review", "Unit 6 Review", "ユニット6の ふくしゅう", [], []],
  ]],
  ["Contrasts & Concessions", "たいひと じょうほ", "Say something is true even though something else is, accept one thing whatever the case, weigh two sides, and stress the obvious and the extreme.",
    ["I can say something is true although it seems it shouldn't be.", "I can say \"whichever it is\" and \"even granting that\".", "I can describe the other side of something.", "I can say something is true, not to mention something else.", "I can say even the most basic thing was not possible."], [
    ["although", "Although I Planted Them", "〜ものの・〜くせに", ["plain form + ものの (although)", "N の / plain form + くせに (critical: even though)"], ["植", "根", "緑", "種", "産", "育"]],
    ["whichever", "Whichever It Is", "〜に しても・〜に せよ", ["N / plain form + に しても / に せよ / に しろ", "〜に しても 〜に しても (whether … or …)"], ["祝", "神", "仏", "御", "寄", "座"]],
    ["other-side", "On the Other Side", "〜はんめん・〜に はんして", ["plain form + 反面 (on the other hand)", "N に 反して (contrary to)"], ["亡", "供", "候", "与", "貧", "過"]],
    ["not-to-mention", "Not to Mention", "〜は もとより", ["N は もちろん (of course)", "N は もとより (not to mention, formal)"], ["竹", "糸", "石", "玉", "貝", "板"]],
    ["not-even", "Not Even Water", "〜すら・〜でさえ", ["N (+ particle) すら (even)", "N で さえ (even, of a person or group)"], ["陽", "固", "希", "漁", "象", "完"]],
    ["review", "Unit 7 Review", "ユニット7の ふくしゅう", [], []],
  ]],
  ["Formal Expressions", "あらたまった ひょうげん", "Use the formal expressions of reports and notices: over an issue, over a period, in addition to, on behalf of, and on the occasion of.",
    ["I can say what a dispute is about and what someone is best at.", "I can say how long or how widely something lasts or spreads.", "I can add one point to another formally.", "I can say someone acts on behalf of someone else.", "I can understand formal notices."], [
    ["over-an-issue", "Arguing Over Numbers", "〜を めぐって・〜に かけては", ["N を めぐって / を めぐる N (over, concerning)", "N に かけては (when it comes to)"], ["角", "線", "短", "秒", "倍", "算"]],
    ["throughout", "Across the Whole Region", "〜に わたって", ["N に わたって / に わたる N (over, across)", "N から N に かけて (from … to)"], ["県", "区", "州", "央", "辺", "周"]],
    ["in-addition", "In Addition to That", "〜に くわえて・〜うえに", ["N に 加えて (in addition to)", "N の / plain form + うえ(に) (on top of)"], ["船", "航", "路", "途", "橋", "輪"]],
    ["on-behalf", "On Behalf of Everyone", "〜に かわって", ["N に 代わって / に 代わり (instead of, on behalf of)", "N を 代表して"], ["迎", "追", "速", "連", "進", "遠"]],
    ["notices", "Notice to All Customers", "〜を もって・〜に さいして", ["N を もって (as of; by means of)", "N に 際して (on the occasion of) / N に つき (because of, per)"], ["億", "兆", "個", "各", "等", "幾"]],
    ["review", "Unit 8 Review", "ユニット8の ふくしゅう", [], []],
  ]],
  ["Memories, News & Wishes", "おもいでと つたえききと ねがい", "Look back on how things used to be, pass on what you heard, wish things had gone differently, give firm advice, and say what you hope for.",
    ["I can say what I used to do and what moves me.", "I can pass on what I heard or was told.", "I can say what I would do if only I could.", "I can give firm advice and say something is not necessary.", "I can say what I really hope will happen."], [
    ["used-to", "We Used to Play in the Fields", "〜ものだ", ["V-た ものだ (used to, nostalgia)", "plain form + ものだ (that is how things are) / ものが ある"], ["田", "野", "林", "森", "草", "虫"]],
    ["i-heard", "I Heard the Lake Froze", "〜とか・〜との ことだ", ["plain form + とか (I heard, vaguely)", "plain form + との ことだ / と いう ことだ (I was told)"], ["池", "湖", "岸", "岩", "谷", "坂"]],
    ["if-only", "If Only I Could", "〜ものなら", ["V-potential + ものなら (if I could)", "V-volitional + ものなら (if you dare)"], ["渡", "込", "抜", "掛", "折", "登"]],
    ["you-should", "You Should Rest", "〜ことだ・〜ことは ない", ["V-る / V-ない ことだ (advice)", "V-る ことは ない (no need to)", "〜ことに (surprisingly, to my …)"], ["宅", "庭", "戸", "門", "柱", "階"]],
    ["i-hope", "I Hope It Comes True", "〜たい ものだ", ["V-たい ものだ (I really wish)", "V-ない ものか / ものだろうか (is there no way to)"], ["箱", "杯", "靴", "札", "筆", "丸"]],
    ["review", "Unit 9 Review", "ユニット9の ふくしゅう", [], []],
  ]],
];

// Kanji from N5–N3, so N2 never re-introduces one.
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "shared/kanji.json"), "utf8"));
const earlier = new Set(catalog.kanji.map(kanji => kanji.character));
const seen = new Map();

const blueprintUnits = units.map(([title, titleJp, description, canDo, lessons], index) => {
  const number = index + 1;
  const unitId = `japanese-n2-unit-${number}`;
  return {
    unit_id: unitId, level: "N2", unit_number: number, sequence: FIRST_SEQUENCE + index, title, title_jp: titleJp, description,
    can_do: canDo, required_xp_level: null, target_vocab: 60,
    lessons: lessons.map(([slug, lessonTitle, lessonTitleJp, grammar, kanji], lessonIndex) => {
      for (const character of kanji) {
        if (earlier.has(character)) throw new Error(`${character} is already taught in N5–N3`);
        if (seen.has(character)) throw new Error(`${character} is scheduled twice: ${seen.get(character)} and ${unitId}-${slug}`);
        seen.set(character, `${unitId}-${slug}`);
      }
      return { lesson_id: `${unitId}-${slug}`, lesson_number: lessonIndex + 1, is_review: lessonIndex === 5, title: lessonTitle, title_jp: lessonTitleJp, grammar, target_vocab: lessonIndex === 5 ? 0 : 10, kanji };
    }),
  };
});

const blueprint = {
  blueprint_version: 1, stage: "0", part: "N2 (part 4 of 6)", status: "written without the user's review, at their request", level: "N2",
  defaults: {
    unit_shape: "5 content lessons + 1 review lesson + 1 assessment (15 questions, pass at 12/15), as in N3",
    script: "Every kanji is written with furigana (<ruby>). Kanji already taught are used in kanji; words whose kanji are not yet taught stay in kana. Sentences are written without word spaces.",
    romaji: "No romaji, as in N3.",
    verbs: "Vocabulary lists verbs in the dictionary form.",
    required_xp_level: "Left null: units unlock by completing the previous unit.",
  },
  units: blueprintUnits,
  kanji_index: {
    new_in_n2: seen.size, course_total_at_end: earlier.size + seen.size,
    target_note: "Common study lists put about 1,000 kanji at the end of N2; this course reaches about 790 with six new kanji per content lesson. It first fills in common kanji N5–N3 left out (田, 私, 内, 合, 取…). JLPT publishes no official kanji list.",
  },
  deviations_and_assumptions: [
    "N2 Unit 1 follows N3 Unit 9 in the unlock chain (sequence 28).",
    "Grammar N3 already covers (〜わけだ, 〜に ちがいない, 〜に たいして, 〜を とおして, 〜一方で, 〜さえ) is reused, not taught again.",
    "Written without the user's review: a native speaker should check the content before learners rely on it.",
  ],
};

fs.writeFileSync(path.join(ROOT, "docs/curriculum/blueprint-n2.json"), `${JSON.stringify(blueprint, null, 2)}\n`);
console.log(`Wrote the N2 blueprint: ${blueprintUnits.length} units, ${seen.size} new kanji (course total ${earlier.size + seen.size}).`);
