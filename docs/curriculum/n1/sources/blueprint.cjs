// Source for the N1 blueprint. Run: node docs/curriculum/n1/sources/blueprint.cjs
// Writes docs/curriculum/blueprint-n1.json. Lesson ids are fixed once issued: change titles freely, never ids.
// A lesson is [slug, title, title_jp, [grammar], [kanji]]; the sixth lesson of each unit is its review.
// Kanji: the rest of the old JLPT 2 list, then school-grade kanji from the old JLPT 1 list, grouped by theme into
// eights. Written without the user's review, at their request.
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../../../..");
const FIRST_SEQUENCE = 37; // N5 holds sequences 1–9, N4 10–18, N3 19–27, N2 28–36.

const units = [
  ["Moments & Milestones", "ときと ふしめ", "Say what happened the instant something else did, what keeps undoing itself, where a series began and ended, and how far something reached.",
    ["I can say someone reacted the instant something happened.", "I can say something keeps being undone as soon as it is done.", "I can say where a series of events began.", "I can say how far something extends, down to the smallest detail.", "I can announce that something ends as of a given time."], [
    ["the-instant", "The Instant He Saw It", "〜なり・〜や いなや", ["V-る + なり (the instant; same subject)", "V-る + や否や (no sooner than)"], ["混", "策", "激", "看", "応", "態", "潔", "独"]],
    ["no-sooner-again", "Forgotten as Soon as Learned", "〜そばから", ["V-る / V-た + そばから (no sooner … than, again and again)"], ["詞", "誌", "冊", "句", "詩", "典", "簡", "講"]],
    ["starting-with", "Starting With Tokyo", "〜を かわきりに", ["N を 皮切りに (starting with)", "N を 皮切りとして"], ["劇", "奏", "唱", "踊", "笛", "俳", "展", "幕"]],
    ["down-to", "Down to the Last Detail", "〜に いたるまで", ["N に 至るまで (even down to)", "N に 至って (only when it came to)"], ["昭", "皇", "后", "殿", "宮", "紀", "墓", "跡"]],
    ["as-of-today", "As of Today", "〜を かぎりに", ["N を 限りに (as of, for the last time)", "N を 最後に"], ["了", "延", "替", "移", "預", "署", "帳", "票"]],
    ["review", "Unit 1 Review", "ユニット1の ふくしゅう", [], []],
  ]],
  ["Limits & Extremes", "げんかいと きょくたん", "Describe things at their extreme: utterly rude, the height of honour, too painful to bear, indescribably cold, and reaching far beyond one place.",
    ["I can say something is utterly unacceptable.", "I can express the very height of a feeling.", "I can say something is too painful to watch or hear.", "I can say something is indescribably so.", "I can say something is not limited to one place or group."], [
    ["utterly", "Utterly Rude", "〜きわまりない", ["な-adj + 極まりない / 極まる (utterly)"], ["敬", "尊", "謝", "賀", "恩", "拝", "伺", "召"]],
    ["height-of", "The Height of Honour", "〜の いたり・〜の きわみ", ["N の 至り (the height of)", "N の 極み (the utmost)"], ["功", "績", "博", "級", "第", "益", "盛", "奮"]],
    ["unbearable", "Too Painful to Watch", "〜に たえない", ["V-る + に 堪えない (too … to bear)", "N に 堪えない (deep feeling: 感謝に堪えない)"], ["恋", "憎", "悩", "涙", "泣", "叫", "快", "患"]],
    ["indescribably", "Indescribably Cold", "〜と いったら ない", ["adj / N + と いったら ない (indescribably)", "〜と いったら ありはしない"], ["湿", "乾", "燥", "凍", "沸", "蒸", "暖", "震"]],
    ["not-just", "Not Just in Japan", "〜に とどまらず", ["N に とどまらず (not limited to)", "N のみならず (not only, formal)"], ["貿", "輸", "欧", "域", "境", "宇", "宙", "巨"]],
    ["review", "Unit 2 Review", "ユニット2の ふくしゅう", [], []],
  ]],
  ["Conditions & Assumptions", "じょうけんと ぜんてい", "Set conditions and assumptions: if it is for someone, nothing without something, nothing until something, whatever happens, and what is taken as agreed.",
    ["I can say I would do anything if it were for someone.", "I can say something is impossible without something else.", "I can say nothing can happen until something is done.", "I can say something holds whatever happens.", "I can state formal assumptions in rules and contracts."], [
    ["if-its-for", "If It's for My Family", "〜と あれば", ["N / plain form + と あれば (if it's for)", "〜と あっては (if it comes to that)"], ["姓", "氏", "幼", "齢", "介", "依", "双", "己"]],
    ["without", "Not Without Your Help", "〜なくしては", ["N なくしては / なしには (without)", "N なしに (without doing)"], ["護", "衛", "救", "防", "保", "養", "災", "隊"]],
    ["unless", "Not Until We Test It", "〜ない ことには", ["V-ない + ことには (unless, not until)"], ["査", "検", "証", "測", "標", "準", "率", "統"]],
    ["whatever", "Whatever They Say", "〜ようが・〜ようと", ["V-volitional + が / と (whatever, even if)", "〜ようが 〜まいが (whether or not)"], ["党", "批", "評", "憲", "律", "条", "宣", "義"]],
    ["taken-as", "Taken as Agreed", "〜ものと する", ["plain form + ものと する (shall be taken as)", "〜ものと 思われる (it is thought that)"], ["承", "提", "属", "序", "張", "弁", "庁", "司"]],
    ["review", "Unit 3 Review", "ユニット3の ふくしゅう", [], []],
  ]],
  ["Reasons & Circumstances", "りゆうと じじょう", "Give reasons in formal style: because of a special occasion, therefore, only because, since one is in a position, and using something as an excuse.",
    ["I can explain a situation caused by a special occasion.", "I can give a logical reason in formal written style.", "I can say I do something only because I care.", "I can say I must act because of my position.", "I can say someone used a situation as an excuse."], [
    ["because-it-is", "Because It's the Festival", "〜と あって", ["N / plain form + と あって (because it is, as expected)"], ["群", "旗", "祈", "宗", "聖", "塔", "鏡", "珍"]],
    ["therefore", "Therefore It Is", "〜ゆえ(に)", ["N (の) / plain form + ゆえ(に) (because, therefore)", "それゆえ (therefore)"], ["素", "酸", "系", "異", "秘", "密", "源", "推"]],
    ["only-because", "Only Because I Care", "〜ばこそ", ["V-ば + こそ (precisely because)", "〜からこそ (review)"], ["志", "徳", "善", "賢", "仁", "忠", "厳", "純"]],
    ["since-i-said", "Since I Said I Would", "〜てまえ", ["V-た / V-る + 手前 (since, because of one's position)"], ["雇", "募", "採", "就", "従", "班", "専", "技"]],
    ["as-an-excuse", "Using It as an Excuse", "〜に かこつけて", ["N に かこつけて (using as an excuse)", "N を いい ことに (taking advantage of)"], ["税", "額", "銭", "株", "価", "損", "販", "贈"]],
    ["review", "Unit 4 Review", "ユニット4の ふくしゅう", [], []],
  ]],
  ["Evaluation & Attitudes", "ひょうかと たいど", "Judge worth and fitness: worth seeing, not even worth mentioning, unbecoming of someone, expected of someone in a position, and feelings one cannot hold back.",
    ["I can say something is worth doing.", "I can say something goes without saying.", "I can say behaviour is unbecoming of someone.", "I can say what is expected of someone in a position.", "I can say I cannot hold back a feeling."], [
    ["worth-it", "Worth Seeing", "〜に あたいする", ["V-る / N + に 値する (worth)", "V-る / N + に 足る (enough to)"], ["豊", "宝", "蔵", "倉", "俵", "肥", "興", "熟"]],
    ["goes-without-saying", "It Goes Without Saying", "〜までも ない", ["V-る + までも ない (no need even to)", "〜までもなく"], ["旧", "永", "翌", "昇", "況", "略", "総", "複"]],
    ["unbecoming", "Unlike a Teacher", "〜らしからぬ", ["N + らしからぬ (unbecoming of)", "N に ふさわしい (befitting)"], ["布", "綿", "絹", "織", "染", "革", "帽", "装"]],
    ["in-a-position", "Someone in Her Position", "〜とも あろう", ["N + とも あろう N (someone of such standing)", "N + たる (one who is)"], ["療", "丁", "士", "挙", "郡", "傷", "創", "我"]],
    ["cannot-hold-back", "I Can't Hold Back My Anger", "〜を きんじえない", ["N + を 禁じ得ない (cannot help feeling)", "V-ない + ではすまない (will not get away with)"], ["武", "刀", "弓", "矢", "射", "敵", "暴", "乱"]],
    ["review", "Unit 5 Review", "ユニット5の ふくしゅう", [], []],
  ]],
  ["Manner & Accompaniment", "ようすと つけたし", "Describe how things are done: alongside other work, without ever doing something, in one's own way, covered in something, and as if to say something.",
    ["I can say I do something alongside my main activity.", "I can say something ended without ever happening.", "I can say someone does something in their own way.", "I can say something is covered in or full of something.", "I can describe an action as if it were saying something."], [
    ["alongside", "Farming Alongside Work", "〜かたわら・〜がてら", ["N の / V-る + かたわら (alongside)", "N / V-stem + がてら (while, combining)"], ["枝", "樹", "松", "梅", "桜", "芽", "枯", "耕"]],
    ["never-did", "Never Got to Eat It", "〜ずじまい", ["V-ない + ずじまい (ended up never)", "V-る + ことなく (without)"], ["穀", "粒", "豆", "卵", "乳", "糖", "甘", "辛"]],
    ["own-way", "In My Own Way", "〜なりに", ["N / plain form + なりに (in one's own way)", "N + ながらに (as it is, while)"], ["机", "床", "畳", "枚", "棒", "針", "塗", "並"]],
    ["covered-in", "Covered in Mud", "〜まみれ・〜ずくめ", ["N + まみれ (covered in)", "N + ずくめ (full of, nothing but)"], ["濯", "汚", "泥", "磨", "詰", "触", "刺", "含"]],
    ["as-if-to-say", "As If to Say Hello", "〜と ばかりに", ["quote + と ばかりに (as if to say)", "V-る + とも なく (without meaning to)"], ["羊", "畜", "牧", "飼", "巣", "隻", "匹", "舟"]],
    ["review", "Unit 6 Review", "ユニット6の ふくしゅう", [], []],
  ]],
  ["Emphasis & Restriction", "きょうちょうと げんてい", "Stress that something is unique, nothing but one thing, not even one, let alone another, and only possible at a certain point.",
    ["I can say something is only possible in one place or with one person.", "I can say something is nothing other than something else.", "I can say not even one can be allowed.", "I can say something is impossible, let alone something harder.", "I can say something happened only at a late point."], [
    ["only-here", "Only in Kyoto", "〜ならでは", ["N + ならでは (unique to)", "N を おいて (other than)"], ["菓", "香", "濃", "薄", "瓶", "缶", "筒", "袋"]],
    ["nothing-but", "Nothing But Hard Work", "〜に ほかならない", ["N / plain form + に ほかならない (nothing other than)", "〜からに ほかならない"], ["胸", "脳", "臓", "骨", "肌", "肩", "腕", "腰"]],
    ["not-a-single", "Not a Single Day Off", "〜たりとも", ["one + counter + たりとも 〜ない (not even one)"], ["膚", "脂", "腸", "脈", "眼", "舌", "筋", "汗"]],
    ["let-alone", "Let Alone Swimming", "〜は おろか", ["N は おろか (let alone)", "N も さることながら (not only … but also)"], ["泉", "河", "湾", "潮", "沈", "滴", "溶", "液"]],
    ["only-at", "Only at Eighty", "〜に して", ["N に して (only at, even for)", "N に して 初めて (not until)"], ["砂", "灰", "鉱", "銅", "磁", "穴", "埋", "掘"]],
    ["review", "Unit 7 Review", "ユニット7の ふくしゅう", [], []],
  ]],
  ["Formal Written Style", "かきことばの ひょうげん", "Read and write formal reports: judged against standards, depending on results, building on premises, in spite of obstacles, and even with the best means.",
    ["I can judge something against a standard or the facts.", "I can say a result depends entirely on something.", "I can say what a plan is based on and takes into account.", "I can say someone acted in spite of difficulties.", "I can say something is possible or impossible even with the best means."], [
    ["in-light-of", "In Light of the Rules", "〜に てらして", ["N に 照らして (in light of)", "N に 即して (in accordance with)"], ["団", "盟", "派", "籍", "紹", "絡", "肯", "般"]],
    ["depending-on", "Depending on the Result", "〜いかんで", ["N (の) いかんで / いかんによって (depending on)", "N の いかんに かかわらず (regardless of)"], ["圧", "爆", "燃", "汽", "器", "零", "符", "模"]],
    ["building-on", "Building on the Survey", "〜を ふまえて", ["N を 踏まえて (based on, taking into account)", "N を 前提に (on the premise of)"], ["復", "修", "補", "整", "仮", "基", "幹", "拡"]],
    ["in-spite-of", "In Spite of the Storm", "〜を ものとも せず", ["N を ものとも せず (in spite of)", "N を よそに (ignoring)"], ["厚", "硬", "柔", "軟", "鈍", "鋭", "荒", "超"]],
    ["even-with", "Even With Modern Science", "〜を もって しても", ["N を もって すれば (with)", "N を もって しても (even with)"], ["築", "造", "設", "層", "幅", "径", "寸", "尺"]],
    ["review", "Unit 8 Review", "ユニット8の ふくしゅう", [], []],
  ]],
  ["Conclusions & Regrets", "けつろんと こうかい", "Close an argument and look back: what will surely happen, what one is forced into, that is all, it can't be, and what one wishes had gone differently.",
    ["I can say something will surely have an effect.", "I can say someone was forced to do something.", "I can say that is all there is to it.", "I can say something is surely not the case.", "I can say I wish something had gone differently, and what I hope for."], [
    ["will-surely", "It Will Surely Move You", "〜ずには おかない", ["V-ない + ずには おかない (will surely)", "V-ない + ないでは おかない"], ["製", "編", "版", "著", "納", "縮", "巻", "縦"]],
    ["forced-to", "Forced to Cancel", "〜を よぎなく される", ["N を 余儀なく される (be forced to)", "N を 余儀なく させる (force to)"], ["接", "挟", "捜", "占", "封", "被", "揮", "操"]],
    ["thats-all", "That's All There Is to It", "〜までだ", ["V-る + までだ (will just)", "V-ば + それまでだ (that's the end of it)"], ["述", "逆", "領", "干", "紅", "裏", "諸", "伸"]],
    ["surely-not", "You're Not a Child", "〜まい・〜では あるまいし", ["V-る + まい (surely not; won't)", "N では あるまいし (it's not as if)"], ["傾", "咲", "喫", "奥", "姿", "垂", "朗", "沿"]],
    ["if-only-you-had", "If Only You Had Told Me", "〜ものを・〜て やまない", ["plain form + ものを (if only, regret)", "V-て + やまない (wish deeply)"], ["駐", "郊", "街", "郵", "隅", "軒", "泊", "往"]],
    ["review", "Unit 9 Review", "ユニット9の ふくしゅう", [], []],
  ]],
];

// Kanji from N5–N2, so N1 never re-introduces one.
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "shared/kanji.json"), "utf8"));
const introducedInN1 = new Set(catalog.lessonIntroductions.filter(entry => entry.lessonId.startsWith("japanese-n1-")).flatMap(entry => entry.introducedKanji));
const earlier = new Set(catalog.kanji.filter(kanji => !introducedInN1.has(kanji.id)).map(kanji => kanji.character));
const seen = new Map();

const blueprintUnits = units.map(([title, titleJp, description, canDo, lessons], index) => {
  const number = index + 1;
  const unitId = `japanese-n1-unit-${number}`;
  return {
    unit_id: unitId, level: "N1", unit_number: number, sequence: FIRST_SEQUENCE + index, title, title_jp: titleJp, description,
    can_do: canDo, required_xp_level: null, target_vocab: 60,
    lessons: lessons.map(([slug, lessonTitle, lessonTitleJp, grammar, kanji], lessonIndex) => {
      for (const character of kanji) {
        if (earlier.has(character)) throw new Error(`${character} is already taught in N5–N2`);
        if (seen.has(character)) throw new Error(`${character} is scheduled twice: ${seen.get(character)} and ${unitId}-${slug}`);
        seen.set(character, `${unitId}-${slug}`);
      }
      return { lesson_id: `${unitId}-${slug}`, lesson_number: lessonIndex + 1, is_review: lessonIndex === 5, title: lessonTitle, title_jp: lessonTitleJp, grammar, target_vocab: lessonIndex === 5 ? 0 : 10, kanji };
    }),
  };
});

const blueprint = {
  blueprint_version: 1, stage: "0", part: "N1 (part 5 of 6)", status: "written without the user's review, at their request", level: "N1",
  defaults: {
    unit_shape: "5 content lessons + 1 review lesson + 1 assessment (15 questions, pass at 12/15), as in N2",
    script: "Every kanji is written with furigana (<ruby>). Kanji already taught are used in kanji; words whose kanji are not yet taught stay in kana. Sentences are written without word spaces.",
    romaji: "No romaji, as in N3 and N2.",
    verbs: "Vocabulary lists verbs in the dictionary form.",
    required_xp_level: "Left null: units unlock by completing the previous unit.",
  },
  units: blueprintUnits,
  kanji_index: {
    new_in_n1: seen.size, course_total_at_end: earlier.size + seen.size,
    target_note: "Common study lists put about 2,000 kanji at the end of N1; this course reaches about 1,150 with eight new kanji per content lesson, covering the rest of the old JLPT 2 list and the school-grade kanji of the old JLPT 1 list. JLPT publishes no official kanji list.",
  },
  deviations_and_assumptions: [
    "N1 Unit 1 follows N2 Unit 9 in the unlock chain (sequence 37).",
    "Grammar N2 already covers (〜やいなや is extended here; 〜ものなら, 〜ざるを得ない, 〜からこそ) is reused, not taught again as new.",
    "Written without the user's review: a native speaker should check the content before learners rely on it.",
  ],
};

fs.writeFileSync(path.join(ROOT, "docs/curriculum/blueprint-n1.json"), `${JSON.stringify(blueprint, null, 2)}\n`);
console.log(`Wrote the N1 blueprint: ${blueprintUnits.length} units, ${seen.size} new kanji (course total ${earlier.size + seen.size}).`);
