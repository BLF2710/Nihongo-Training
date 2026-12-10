// Source for the N2 mock exam. Run: node docs/curriculum/n2/sources/mock-exam.cjs
// Writes shared/course/mock-exams.json (other levels in that file are kept).
// A question is [prompt, correct answer, [three wrong answers], explanation]. Only grammar, vocabulary and kanji
// taught up to the end of N2 are used. Furigana shorthand 漢字{かんじ} is expanded as in the lessons; the word in
// 【 】 is the one being asked about and stays bare. The script refuses kanji outside the course and bare kanji
// anywhere else. Written without the user's review, at their request.
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "../../../..");

const sections = [
  {
    id: "vocabulary", title: "Vocabulary & Kanji", titleJp: "もじ・ごい",
    groups: [
      {
        instruction: "Choose the reading of the word in 【 】.",
        questions: [
          ["この町{まち}の【人口】は年々{ねんねん}減{へ}っている。", "じんこう", ["にんこう", "ひとくち", "じんく"], "人口 is read じんこう: population."],
          ["来週{らいしゅう}、祖父{そふ}は目{め}の【手術】を受{う}ける。", "しゅじゅつ", ["てじゅつ", "しゅうじゅつ", "しゅじつ"], "手術 is read しゅじゅつ: surgery."],
          ["困{こま}ったことがあったら、いつでも【相談】してください。", "そうだん", ["そうたん", "しょうだん", "あいだん"], "相談 is read そうだん: consultation."],
          ["この地方{ちほう}は【気候】が穏{おだ}やかだ。", "きこう", ["きそう", "けこう", "きごう"], "気候 is read きこう: climate."],
          ["朝{あさ}、シャワーを【浴】びてから出{で}かける。", "あ", ["よく", "あび", "う"], "浴びる is read あびる: to take (a shower)."],
        ],
      },
      {
        instruction: "Choose the kanji for the word in 【 】.",
        questions: [
          ["留学{りゅうがく}は、自分{じぶん}を変{か}えるいい【きかい】だ。", "機会", ["機械", "期会", "気会"], "きかい, a chance, is written 機会. 機械 is a machine."],
          ["次{つぎ}の角{かど}を右{みぎ}に【まがって】ください。", "曲がって", ["回がって", "向がって", "折がって"], "まがる, to turn, is written 曲がる."],
          ["プレゼントをきれいな紙{かみ}で【つつんだ】。", "包んだ", ["抱んだ", "運んだ", "込んだ"], "つつむ, to wrap, is written 包む."],
          ["失敗{しっぱい}を【はんせい】して、次{つぎ}に生{い}かしたい。", "反省", ["反正", "半省", "反生"], "はんせい, reflection, is written 反省."],
          ["学校{がっこう}までは長{なが}い【さかみち】を上{のぼ}る。", "坂道", ["板道", "坂通", "坂路"], "さかみち, a sloping road, is written 坂道."],
        ],
      },
      {
        instruction: "Choose the best word for (　　).",
        questions: [
          ["仕事{しごと}は（　　）に進{すす}んでいます。予定{よてい}通{どお}り終{お}わりそうです。", "順調{じゅんちょう}", ["順番{じゅんばん}", "大勢{おおぜい}", "完全{かんぜん}"], "Going smoothly: 順調{じゅんちょう}."],
          ["少{すこ}しの（　　）が、大{おお}きな事故{じこ}につながる。", "油断{ゆだん}", ["判断{はんだん}", "予算{よさん}", "印象{いんしょう}"], "A moment's carelessness: 油断{ゆだん}."],
          ["この店{みせ}にはいろいろな（　　）のパンがある。", "種類{しゅるい}", ["種{たね}", "材料{ざいりょう}", "衣服{いふく}"], "Many kinds: 種類{しゅるい}."],
          ["引{ひ}っ越{こ}しの荷物{にもつ}は、安{やす}い（　　）で送{おく}った。", "船便{ふなびん}", ["航海{こうかい}", "線路{せんろ}", "車輪{しゃりん}"], "Sea mail: 船便{ふなびん}."],
          ["法律{ほうりつ}の前{まえ}では、誰{だれ}でも（　　）だ。", "平等{びょうどう}", ["個人{こじん}", "各自{かくじ}", "一個{いっこ}"], "Equal: 平等{びょうどう}."],
        ],
      },
      {
        instruction: "Choose the sentence closest in meaning.",
        questions: [
          ["雨{あめ}がひどいので、試合{しあい}を中止{ちゅうし}せざるを得{え}ない。", "雨{あめ}がひどいので、試合{しあい}を中止{ちゅうし}するしかない。", ["雨{あめ}がひどくても、試合{しあい}はする。", "雨{あめ}がひどいので、試合{しあい}を中止{ちゅうし}するかもしれない。", "雨{あめ}がひどいが、中止{ちゅうし}する必要{ひつよう}はない。"], "ざるを得{え}ない: there's no other way."],
          ["その質問{しつもん}にはお答{こた}えしかねます。", "その質問{しつもん}には答{こた}えられません。", ["その質問{しつもん}にはすぐ答{こた}えます。", "その質問{しつもん}に答{こた}えるかもしれません。", "その質問{しつもん}に答{こた}えなければなりません。"], "かねる: (polite) cannot."],
          ["彼{かれ}は年{とし}のわりに若{わか}く見{み}える。", "彼{かれ}は実際{じっさい}の年{とし}より若{わか}く見{み}える。", ["彼{かれ}は若{わか}いので、若{わか}く見{み}える。", "彼{かれ}は年{とし}より上{うえ}に見{み}える。", "彼{かれ}は自分{じぶん}の年{とし}を知{し}らない。"], "わりに: considering."],
        ],
      },
    ],
  },
  {
    id: "grammar", title: "Grammar", titleJp: "ぶんぽう",
    groups: [
      {
        instruction: "Choose the best word or form for (　　).",
        questions: [
          ["家{いえ}に着{つ}く（　　）、雨{あめ}が降{ふ}り出{だ}した。", "やいなや", ["ものの", "うえに", "反面{はんめん}"], "As soon as: V-る や(いなや)."],
          ["初心者{しょしんしゃ}に（　　）、上手{じょうず}だ。", "しては", ["とって", "わたって", "加{くわ}えて"], "For a: にしては."],
          ["この映画{えいが}は本当{ほんとう}の話{はなし}に（　　）作{つく}られた。", "基{もと}づいて", ["応{おう}じて", "代{か}わって", "反{はん}して"], "Based on: に基{もと}づいて."],
          ["年齢{ねんれい}を（　　）、誰{だれ}でも参加{さんか}できます。", "問{と}わず", ["めぐって", "かけては", "もとより"], "Regardless of: を問{と}わず."],
          ["そんな運転{うんてん}をしたら、事故{じこ}を起{お}こし（　　）。", "かねない", ["かねる", "がちだ", "ようがない"], "Could well: かねない."],
          ["彼女{かのじょ}は泣{な}き出{だ}さん（　　）の顔{かお}をしていた。", "ばかり", ["ほか", "がち", "もの"], "As if about to: んばかり."],
          ["知{し}っている（　　）、教{おし}えてくれない。", "くせに", ["わりに", "ものなら", "からして"], "Critical even though: くせに."],
          ["忙{いそが}しくて、水{みず}（　　）飲{の}めなかった。", "すら", ["もとより", "ばかりか", "どころか"], "Even: すら."],
          ["新{あたら}しい空港{くうこう}を（　　）、住民{じゅうみん}が反対{はんたい}している。", "めぐって", ["わたって", "かけては", "際{さい}して"], "Over an issue: をめぐって."],
          ["本日{ほんじつ}を（　　）閉店{へいてん}いたします。", "もって", ["めぐって", "通{つう}じて", "わたって"], "As of: をもって."],
          ["上手{じょうず}になりたければ、毎日{まいにち}練習{れんしゅう}する（　　）。", "ことだ", ["ものだ", "ことはない", "とか"], "Advice: ことだ."],
          ["いつか世界{せかい}を旅行{りょこう}し（　　）。", "たいものだ", ["たものだ", "ないものか", "ようものなら"], "A deep wish: たいものだ."],
        ],
      },
      {
        instruction: "Choose the most suitable expression for the situation.",
        questions: [
          ["（店員{てんいん}が客{きゃく}に）申{もう}し訳{わけ}ございませんが、お荷物{にもつ}はお預{あず}かり（　　）。", "しかねます", ["しかねません", "するほかない", "しがちです"], "A polite refusal: かねます."],
          ["（電話{でんわ}を受{う}けて上司{じょうし}に）田中{たなか}さんは三十分{さんじゅっぷん}ほど遅{おく}れる（　　）。", "とのことです", ["とかです", "ものです", "ことです"], "Passing on a message politely: とのことです."],
          ["（工事{こうじ}現場{げんば}の看板{かんばん}）工事中{こうじちゅう}（　　）、通行{つうこう}できません。", "につき", ["にかけては", "をめぐって", "に反{はん}して"], "A reason on a sign: につき."],
          ["（卒業式{そつぎょうしき}で）卒業生{そつぎょうせい}を（　　）、お礼{れい}を申{もう}し上{あ}げます。", "代表{だいひょう}して", ["代{か}わって", "めぐって", "問{と}わず"], "Speaking for the group: を代表{だいひょう}して."],
        ],
      },
    ],
  },
  {
    id: "reading", title: "Reading", titleJp: "どっかい",
    groups: [
      {
        instruction: "Read the notice and answer the questions.",
        passage: "【市民{しみん}プールのお知{し}らせ】\n当{とう}プールは、建物{たてもの}の工事{こうじ}に際{さい}して、七月{しちがつ}一日{ついたち}から八月{はちがつ}末{まつ}まで、二{に}か月{げつ}にわたって休館{きゅうかん}いたします。\nご利用{りよう}の皆様{みなさま}にはご迷惑{めいわく}をおかけしますが、ご理解{りかい}をお願{ねが}いいたします。\nなお、休館{きゅうかん}中{ちゅう}は、市民{しみん}の皆様{みなさま}のご要望{ようぼう}にこたえて、駅前{えきまえ}の体育館{たいいくかん}の利用{りよう}時間{じかん}を延{の}ばします。年齢{ねんれい}を問{と}わず、どなたでもご利用{りよう}いただけます。料金{りょうきん}は利用{りよう}時間{じかん}に応{おう}じて決{き}まります。",
        questions: [
          ["Why is the pool closing?", "Because of building work", ["Because of a typhoon", "Because there are too few users", "Because the water is dirty"], "建物{たてもの}の工事{こうじ}に際{さい}して."],
          ["What will happen at the gym near the station?", "It will stay open longer.", ["It will close too.", "It will become a pool.", "Only children can use it."], "利用{りよう}時間{じかん}を延{の}ばします."],
          ["How is the gym fee decided?", "By how long you use it", ["By your age", "By where you live", "It is free"], "料金{りょうきん}は利用{りよう}時間{じかん}に応{おう}じて決{き}まります."],
        ],
      },
      {
        instruction: "Read the essay and answer the questions.",
        passage: "子{こ}どものころ、夏{なつ}になると祖父{そふ}の村{むら}へ行{い}き、毎日{まいにち}川{かわ}で泳{およ}いだものだ。村{むら}は不便{ふべん}な反面{はんめん}、自然{しぜん}が豊{ゆた}かで、夜{よる}は星{ほし}がきれいだった。\nところが去年{きょねん}、久{ひさ}しぶりに村{むら}を訪{たず}ねると、人{ひと}はほとんどいなかった。若{わか}い人{ひと}は仕事{しごと}を求{もと}めて都会{とかい}に出{で}ざるを得{え}ないのだそうだ。祖父{そふ}の家{いえ}も、誰{だれ}も住{す}んでいないかのように静{しず}かだった。\nあの村{むら}がこのままなくなってしまうのは寂{さび}しい。何{なん}とか村{むら}を残{のこ}せないものかと、今{いま}、友人{ゆうじん}たちと話{はな}し合{あ}っている。",
        questions: [
          ["What did the writer do in the village as a child?", "Swam in the river every day", ["Worked on a farm", "Went to school", "Built a house"], "毎日{まいにち}川{かわ}で泳{およ}いだものだ."],
          ["Why have young people left the village?", "They have to go to the city for work.", ["The river dried up.", "The village became too crowded.", "They didn't like the stars."], "仕事{しごと}を求{もと}めて都会{とかい}に出{で}ざるを得{え}ない."],
          ["What is the writer doing now?", "Discussing with friends how to save the village", ["Moving back to the village", "Selling the grandfather's house", "Writing a guidebook"], "何{なん}とか村{むら}を残{のこ}せないものかと…話{はな}し合{あ}っている."],
        ],
      },
    ],
  },
];

// Furigana as in the lessons; a word whose kanji are not in the course is written in kana from its reading.
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "shared/kanji.json"), "utf8"));
const taught = new Set(catalog.kanji.map(kanji => kanji.character));
const SHORTHAND = /([\p{Script=Han}々]+)\{([ぁ-ゖァ-ヺー]+)\}/gu;
const expand = text => text.replace(SHORTHAND, (match, kanji, reading) => [...kanji].every(character => taught.has(character) || character === "々")
  ? `<ruby>${kanji}<rt>${reading}</rt></ruby>` : reading);
// Explanations are shown after the exam and name the word asked about, so they may show it bare.
function checked(text, { mayBeBare = false } = {}) {
  const shown = expand(text);
  const outside = shown.replace(/<ruby>.*?<\/ruby>/g, "").replace(/【[^】]*】/g, "");
  const bare = [...outside].filter(character => /\p{Script=Han}/u.test(character));
  if (bare.length && !mayBeBare) throw new Error(`Kanji without furigana in: ${text}`);
  const untaught = [...shown.replace(/<rt>.*?<\/rt>/g, "")].filter(character => /\p{Script=Han}/u.test(character) && character !== "々" && !taught.has(character));
  if (untaught.length) throw new Error(`Kanji outside the course (${untaught.join("")}) in: ${text}`);
  return shown;
}

let count = 0;
const exam = {
  id: "japanese-n2-mock-exam", level: "N2", title: "N2 Mock Exam", minutes: 60, passPercent: 60, sectionMinPercent: 40,
  sections: sections.map(section => ({
    id: section.id, title: section.title, titleJp: section.titleJp,
    groups: section.groups.map(group => ({
      instruction: group.instruction, ...(group.passage ? { passage: checked(group.passage) } : {}),
      questions: group.questions.map(([prompt, correct, wrong, explanation]) => {
        if (wrong.length !== 3 || new Set([correct, ...wrong]).size !== 4) throw new Error(`Question needs four different options: ${prompt}`);
        const correctIndex = [1, 3, 0, 2, 3, 1, 0, 2, 0, 3, 2, 1][count % 12];
        // Options that ask the learner to pick a kanji spelling are bare on purpose.
        const option = text => checked(text, { mayBeBare: group.instruction.startsWith("Choose the kanji") });
        const options = [...wrong].map(option);
        options.splice(correctIndex, 0, option(correct));
        return { id: `${section.id}-${++count}`, prompt: checked(prompt), options, correctIndex, explanation: checked(explanation, { mayBeBare: true }) };
      }),
    })),
  })),
};

const file = path.join(ROOT, "shared/course/mock-exams.json");
const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
all[exam.level] = exam;
fs.writeFileSync(file, `${JSON.stringify(all, null, 2)}\n`);
console.log(`Wrote the ${exam.level} mock exam: ${count} questions in ${exam.sections.length} sections.`);
