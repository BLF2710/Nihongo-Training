// Source for the N1 mock exam. Run: node docs/curriculum/n1/sources/mock-exam.cjs
// Writes shared/course/mock-exams.json (other levels in that file are kept).
// A question is [prompt, correct answer, [three wrong answers], explanation]. Only grammar, vocabulary and kanji
// taught up to the end of N1 are used. Furigana shorthand 漢字{かんじ} is expanded as in the lessons; the word in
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
          ["この寺{てら}の仏像{ぶつぞう}は【国宝】に指定{してい}されている。", "こくほう", ["こくたから", "くにほう", "こっぽう"], "国宝 is read こくほう: national treasure."],
          ["事故{じこ}の【被害】は思{おも}ったより大{おお}きかった。", "ひがい", ["ひかい", "びがい", "ひけい"], "被害 is read ひがい: damage."],
          ["説明{せつめい}を聞{き}いて、やっと【納得】できた。", "なっとく", ["のうとく", "なとく", "なっどく"], "納得 is read なっとく: being convinced."],
          ["この会社{かいしゃ}は社員{しゃいん}を【募集】している。", "ぼしゅう", ["もしゅう", "ぼしゅ", "ぼうしゅう"], "募集 is read ぼしゅう: recruitment."],
          ["雨{あめ}の日{ひ}は、駅{えき}への道{みち}が【混】み合{あ}う。", "こ", ["ま", "こん", "ぬ"], "混み合う is read こみあう: to be crowded."],
        ],
      },
      {
        instruction: "Choose the kanji for the word in 【 】.",
        questions: [
          ["新{あたら}しい【ほうしん】が会議{かいぎ}で決{き}まった。", "方針", ["方信", "法針", "方新"], "ほうしん, a policy, is written 方針."],
          ["暑{あつ}さで、氷{こおり}がすぐに【とけた】。", "溶けた", ["解けた", "浴けた", "容けた"], "とける, to melt, is written 溶ける here."],
          ["彼{かれ}は【するどい】質問{しつもん}をした。", "鋭い", ["鈍い", "税い", "説い"], "するどい, sharp, is written 鋭い."],
          ["この町{まち}は自然{しぜん}が【ゆたか】だ。", "豊か", ["農か", "富か", "豆か"], "ゆたか, rich, is written 豊か."],
          ["地震{じしん}で、古{ふる}い家{いえ}が少{すこ}し【かたむいた】。", "傾いた", ["頃いた", "傷いた", "順いた"], "かたむく, to lean, is written 傾く."],
        ],
      },
      {
        instruction: "Choose the best word for (　　).",
        questions: [
          ["この映画{えいが}は（　　）に値{あたい}する作品{さくひん}だ。", "一見{いっけん}", ["一応{いちおう}", "一般{いっぱん}", "一斉{いっせい}"], "Worth seeing: 一見{いっけん}に値{あたい}する."],
          ["台風{たいふう}で、試合{しあい}は中止{ちゅうし}を（　　）なくされた。", "余儀{よぎ}", ["余裕{よゆう}", "遠慮{えんりょ}", "油断{ゆだん}"], "Forced to: 余儀{よぎ}なくされる."],
          ["彼{かれ}は（　　）な考{かんが}え方{かた}ができる人{ひと}だ。", "柔軟{じゅうなん}", ["硬貨{こうか}", "鈍感{どんかん}", "複雑{ふくざつ}"], "Flexible: 柔軟{じゅうなん}."],
          ["今回{こんかい}の調査{ちょうさ}の結果{けっか}を（　　）、計画{けいかく}を見直{みなお}す。", "踏{ふ}まえて", ["除{のぞ}いて", "通{つう}じて", "込{こ}めて"], "Based on: を踏{ふ}まえて."],
          ["その店{みせ}は大手{おおて}による市場{しじょう}の（　　）で閉店{へいてん}した。", "独占{どくせん}", ["独立{どくりつ}", "独特{どくとく}", "単独{たんどく}"], "Monopoly: 独占{どくせん}."],
        ],
      },
      {
        instruction: "Choose the sentence closest in meaning.",
        questions: [
          ["そんな簡単{かんたん}なことは、説明{せつめい}するまでもない。", "説明{せつめい}する必要{ひつよう}はない。", ["説明{せつめい}しなければならない。", "説明{せつめい}するのは難{むずか}しい。", "説明{せつめい}してもらいたい。"], "までもない: there's no need to."],
          ["一日{いちにち}たりとも練習{れんしゅう}を休{やす}んだことはない。", "毎日{まいにち}休{やす}まずに練習{れんしゅう}している。", ["一日{いちにち}だけ練習{れんしゅう}を休{やす}んだ。", "練習{れんしゅう}はほとんどしない。", "時々{ときどき}練習{れんしゅう}を休{やす}む。"], "たりとも: not even one."],
          ["言{い}ってくれれば手伝{てつだ}ったものを。", "言{い}ってくれなかったので、手伝{てつだ}えなくて残念{ざんねん}だ。", ["言{い}われたので、手伝{てつだ}った。", "言{い}われても、手伝{てつだ}わない。", "言{い}ってくれたら、手伝{てつだ}いたい。"], "ものを: regret."],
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
          ["ベルが鳴{な}る（　　）、子{こ}どもたちは教室{きょうしつ}を飛{と}び出{だ}した。", "や否{いな}や", ["かたわら", "ものを", "までもなく"], "The instant: や否{いな}や."],
          ["この仕事{しごと}を任{まか}せられるのは、彼{かれ}を（　　）他{ほか}にいない。", "おいて", ["もって", "よそに", "踏{ふ}まえて"], "No one but: をおいて."],
          ["子{こ}どものためと（　　）、どんな苦労{くろう}もいとわない。", "あれば", ["あって", "いえども", "すれば"], "If it's for: とあれば."],
          ["実際{じっさい}に使{つか}ってみない（　　）、良{よ}さは分{わ}からない。", "ことには", ["ものを", "までも", "ばかりに"], "Not until: ないことには."],
          ["誰{だれ}が何{なん}と言{い}お（　　）、私{わたし}は自分{じぶん}の道{みち}を行{い}く。", "うが", ["うとも思{おも}わず", "うにも", "うなら"], "Whatever: ようが."],
          ["医者{いしゃ}とも（　　）者{もの}が、そんな間違{まちが}いをするとは。", "あろう", ["ある", "あれ", "あって"], "Someone of such standing: ともあろう."],
          ["子{こ}どもたちは泥{どろ}（　　）になって遊{あそ}んだ。", "まみれ", ["ずくめ", "なりに", "がてら"], "Covered in: まみれ."],
          ["泳{およ}ぐことは（　　）、水{みず}に入{はい}ることもできない。", "おろか", ["さることながら", "ともかく", "ならでは"], "Let alone: はおろか."],
          ["試験{しけん}の結果{けっか}（　　）、進学{しんがく}できるかどうかが決{き}まる。", "いかんで", ["にかこつけて", "をよそに", "ならでは"], "Depending on: いかんで."],
          ["最新{さいしん}の科学{かがく}をもって（　　）、地震{じしん}を正確{せいかく}に予測{よそく}することはできない。", "しても", ["すれば", "いれば", "なれば"], "Even with: をもってしても."],
          ["この映画{えいが}は見{み}る人{ひと}を感動{かんどう}させずには（　　）。", "おかない", ["すまない", "いられない", "ならない"], "Will surely: ずにはおかない."],
          ["子{こ}どもでは（　　）、自分{じぶん}でやりなさい。", "あるまいし", ["あるものを", "あるまで", "あろうが"], "It's not as if: ではあるまいし."],
        ],
      },
      {
        instruction: "Choose the most suitable expression for the situation.",
        questions: [
          ["（劇場{げきじょう}のお知{し}らせ）当劇場{とうげきじょう}は、本日{ほんじつ}の公演{こうえん}を（　　）閉館{へいかん}いたします。", "最後{さいご}に", ["皮切{かわき}りに", "よそに", "おいて"], "As of today, the last: を最後{さいご}に."],
          ["（規則{きそく}）期限{きげん}までに提出{ていしゅつ}がない場合{ばあい}は、辞退{じたい}した（　　）。", "ものとする", ["ものを", "までだ", "ことには"], "The language of rules: ものとする."],
          ["（賞{しょう}を受{う}けて）この賞{しょう}は、皆{みな}さんの支{ささ}えのおかげに（　　）。", "ほかなりません", ["すぎません", "たりません", "かかわりません"], "Nothing other than: にほかならない."],
          ["（卒業式{そつぎょうしき}の挨拶{あいさつ}）皆{みな}さんの今後{こんご}の活躍{かつやく}を願{ねが}って（　　）。", "やみません", ["おきません", "すみません", "かまいません"], "A deep wish: てやまない."],
        ],
      },
    ],
  },
  {
    id: "reading", title: "Reading", titleJp: "どっかい",
    groups: [
      {
        instruction: "Read the notice and answer the questions.",
        passage: "【ひかり市民{しみん}ホール 利用{りよう}規則{きそく}】\n利用{りよう}を希望{きぼう}する団体{だんたい}は、使用日{しようび}の一{いっ}か月{げつ}前{まえ}までに申込書{もうしこみしょ}を提出{ていしゅつ}するものとする。期限{きげん}までに料金{りょうきん}の支払{しはら}いがない場合{ばあい}は、申込{もうしこみ}を取{と}り消{け}したものとする。\n理由{りゆう}のいかんにかかわらず、利用者{りようしゃ}の都合{つごう}による取{と}り消{け}しの場合{ばあい}、料金{りょうきん}は返{かえ}さない。ただし、災害{さいがい}によりホールが使用{しよう}できない場合{ばあい}は、この限{かぎ}りではない。",
        questions: [
          ["When must the application be submitted?", "At least a month before the date", ["On the day", "A week before", "After the event"], "使用日{しようび}の一{いっ}か月{げつ}前{まえ}までに."],
          ["What happens if the fee is not paid by the deadline?", "The application is treated as cancelled.", ["The fee doubles.", "Nothing happens.", "The hall becomes free."], "申込{もうしこみ}を取{と}り消{け}したものとする."],
          ["When is the fee returned?", "When a disaster makes the hall unusable", ["Whenever the user cancels", "When it rains", "Never, in any case"], "災害{さいがい}により…この限{かぎ}りではない."],
        ],
      },
      {
        instruction: "Read the essay and answer the questions.",
        passage: "祖父{そふ}は役場{やくば}で働{はたら}くかたわら、小{ちい}さな牧場{ぼくじょう}で羊{ひつじ}を飼{か}っていた。子{こ}どもの頃{ころ}、夏休{なつやす}みに遊{あそ}びに行{い}くと、羊{ひつじ}たちは待{ま}ってましたとばかりに集{あつ}まってきた。\n祖父{そふ}は口数{くちかず}の少{すく}ない人{ひと}だったが、祖父{そふ}なりに私{わたし}を可愛{かわい}がってくれたのだと思{おも}う。大人{おとな}になってからは仕事{しごと}が忙{いそが}しく、牧場{ぼくじょう}に行{い}かずじまいだった。会{あ}いに行{い}けばよかったものを、と今{いま}も思{おも}う。",
        questions: [
          ["What did the grandfather do besides his job?", "He kept sheep.", ["He grew rice.", "He caught fish.", "He ran a shop."], "役場{やくば}で働{はたら}くかたわら、羊{ひつじ}を飼{か}っていた."],
          ["How did the sheep behave when the writer came?", "They gathered as if they had been waiting.", ["They ran away.", "They ignored the writer.", "They slept."], "待{ま}ってましたとばかりに集{あつ}まってきた."],
          ["How does the writer feel now?", "Regretful about not visiting", ["Happy about visiting often", "Angry at the grandfather", "Glad to be busy"], "会{あ}いに行{い}けばよかったものを."],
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
  id: "japanese-n1-mock-exam", level: "N1", title: "N1 Mock Exam", minutes: 60, passPercent: 60, sectionMinPercent: 40,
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
