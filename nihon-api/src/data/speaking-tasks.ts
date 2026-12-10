import type { CourseLevel } from "../grading/jfGrading";
import type { SpeakingTaskKind } from "../grading/speakingCriteria";

// Speaking test tasks for N3 and above (GRADING.md section 2). Prompts and Can-do statements are our own wording,
// aligned with JF Standard levels; they are not official JF Can-do text. Japanese uses the course shorthand
// 漢字{かな} for furigana, turned into ruby markup (for display) and plain text (for speech services) below.

type TaskSource = {
  id: string; level: CourseLevel; kind: SpeakingTaskKind; title: string; canDo: string;
  /** What to do, in English. */
  instructions: string;
  /** The question or situation in Japanese (production), or what the other speaker says (interaction). */
  prompt?: string;
  speaker?: string;
  /** The passage to read (read-aloud). */
  passage?: string;
  minSeconds: number;
};

export const MAX_ANSWER_SECONDS = 30;

const TASKS: TaskSource[] = [
  // ---- N3 (B1)
  {
    id: "n3-read-park", level: "N3", kind: "read_aloud", title: "Read aloud: the park in my town", minSeconds: 5,
    canDo: "Can read aloud a short, familiar text clearly enough to be understood.",
    instructions: "Read the passage aloud at a natural pace.",
    passage: "私{わたし}の町{まち}には大{おお}きな公園{こうえん}があります。春{はる}になると、桜{さくら}を見{み}にたくさんの人{ひと}が集{あつ}まります。週末{しゅうまつ}は家族{かぞく}と散歩{さんぽ}したり、お弁当{べんとう}を食{た}べたりして、のんびり過{す}ごします。",
  },
  {
    id: "n3-my-town", level: "N3", kind: "production", title: "Introduce your town", minSeconds: 15,
    canDo: "Can describe their town or neighbourhood in simple connected sentences and give a reason for a recommendation.",
    instructions: "Describe your town: what kind of place it is, one place you recommend, and why.",
    prompt: "あなたの町{まち}を紹介{しょうかい}してください。どんな所{ところ}か、おすすめの場所{ばしょ}はどこか、理由{りゆう}も話{はな}してください。",
  },
  {
    id: "n3-trip", level: "N3", kind: "production", title: "A trip you enjoyed", minSeconds: 15,
    canDo: "Can tell a simple story about a past experience, in order, and say how they felt about it.",
    instructions: "Talk about the most enjoyable trip you have taken: when and where you went, what you did, and why it was fun.",
    prompt: "今{いま}までで一番{いちばん}楽{たの}しかった旅行{りょこう}について話{はな}してください。いつ、どこへ行{い}って、何{なに}をしたか、どうして楽{たの}しかったかを話{はな}してください。",
  },
  {
    id: "n3-decline", level: "N3", kind: "interaction", title: "Turn down an invitation", minSeconds: 8,
    canDo: "Can politely turn down an invitation from a friend, give a reason and suggest another time.",
    instructions: "Your friend invites you to a film. You can't go on Saturday: say no politely, give a reason, and suggest another day.",
    speaker: "Friend", prompt: "来週{らいしゅう}の土曜日{どようび}、一緒{いっしょ}に映画{えいが}を見{み}に行{い}かない？",
  },
  // Each further N3 task practises one unit's theme (docs/curriculum/blueprint-n3.json).
  {
    id: "n3-read-dorm-rules", level: "N3", kind: "read_aloud", title: "Read aloud: the rules of my dorm", minSeconds: 6,
    canDo: "Can read aloud a short text about rules and habits clearly enough to be understood.",
    instructions: "Read the passage aloud at a natural pace.",
    passage: "この寮{りょう}では、夜{よる}十一時{じゅういちじ}からは静{しず}かにすることになっています。ごみは決{き}められた日{ひ}の朝{あさ}に出{だ}さなければなりません。わたしは毎朝{まいあさ}六時{ろくじ}に起{お}きることにしています。早{はや}く起{お}きると、一日{いちにち}を長{なが}く使{つか}えるからです。",
  },
  {
    id: "n3-read-news", level: "N3", kind: "read_aloud", title: "Read aloud: a local news report", minSeconds: 6,
    canDo: "Can read aloud a short news report in formal Japanese with clear pronunciation.",
    instructions: "Read the news report aloud, clearly and at a steady pace, like a newsreader.",
    passage: "昨日{きのう}、市内{しない}で大雨{おおあめ}による事故{じこ}がありました。警察{けいさつ}によると、けがをした人{ひと}はいないということです。雨{あめ}は今夜{こんや}まで続{つづ}く見込{みこ}みで、市{し}は注意{ちゅうい}を呼{よ}びかけています。",
  },
  {
    id: "n3-plans-changed", level: "N3", kind: "production", title: "When plans suddenly changed", minSeconds: 15,
    canDo: "Can tell what they were about to do, were doing or had just done when something happened, in order.",
    instructions: "Talk about a time your plans suddenly changed: what you were about to do, what happened, and what you did then.",
    prompt: "何{なに}かをしようとしたところで、急{きゅう}に予定{よてい}が変{か}わったことはありますか。何{なに}があったか、そのときどうしたかを話{はな}してください。",
  },
  {
    id: "n3-city-or-country", level: "N3", kind: "production", title: "City or countryside?", minSeconds: 15,
    canDo: "Can compare two options and explain which they prefer, with reasons.",
    instructions: "If you could choose, would you rather live in a big city or in the countryside? Compare the two and give your reasons.",
    prompt: "住{す}むなら、都会{とかい}と田舎{いなか}とどちらがいいですか。二{ふた}つを比{くら}べて、理由{りゆう}も話{はな}してください。",
  },
  {
    id: "n3-healthy-habit", level: "N3", kind: "production", title: "A habit you keep", minSeconds: 15,
    canDo: "Can describe a habit they keep, say when and why they started it, and what has changed since.",
    instructions: "Talk about something you make a point of doing for your health: since when, why you started, and how it has helped.",
    prompt: "健康{けんこう}のために、毎日{まいにち}するようにしていることはありますか。いつから、どうして始{はじ}めたか、何{なに}が変{か}わったかを話{はな}してください。",
  },
  {
    id: "n3-cant-sleep", level: "N3", kind: "interaction", title: "Advise a friend who can't sleep", minSeconds: 8,
    canDo: "Can respond to a friend's problem with sympathy, a guess at the cause and a suggestion.",
    instructions: "Your friend says they can't sleep well lately. Show sympathy, guess at a possible cause, and suggest something to try.",
    speaker: "Friend", prompt: "最近{さいきん}、夜{よる}よく眠{ねむ}れないんだ。どうしたらいいと思{おも}う？",
  },
  {
    id: "n3-exchange", level: "N3", kind: "interaction", title: "Return faulty headphones", minSeconds: 8,
    canDo: "Can explain a problem with something they bought and ask politely for an exchange.",
    instructions: "You bought headphones here yesterday, but one side makes no sound. Explain the problem politely and ask to exchange them.",
    speaker: "Shop assistant", prompt: "いらっしゃいませ。どうなさいましたか。",
  },
  {
    id: "n3-favour", level: "N3", kind: "interaction", title: "Ask a senior for a favour", minSeconds: 8,
    canDo: "Can ask someone senior for a favour politely, saying why and thanking them.",
    instructions: "You have written an email in Japanese for work and are not sure it is correct. Ask your senior colleague politely to check it, say why, and thank them.",
    speaker: "Senior colleague", prompt: "どうしたの？何{なに}か困{こま}ってる？",
  },
  // ---- N2 (B2)
  {
    id: "n2-read-remote", level: "N2", kind: "read_aloud", title: "Read aloud: working from home", minSeconds: 6,
    canDo: "Can read aloud a short text on a general topic with clear, natural pronunciation.",
    instructions: "Read the passage aloud at a natural pace.",
    passage: "最近{さいきん}、在宅勤務{ざいたくきんむ}をする人{ひと}が増{ふ}えています。通勤{つうきん}の時間{じかん}がなくなって便利{べんり}になった一方{いっぽう}で、仕事{しごと}と生活{せいかつ}の区別{くべつ}がつきにくくなったという声{こえ}も少{すく}なくありません。",
  },
  {
    id: "n2-online-classes", level: "N2", kind: "production", title: "Online or classroom lessons?", minSeconds: 20,
    canDo: "Can give a clear opinion on a familiar issue, supported by reasons and an example.",
    instructions: "Which do you prefer, online lessons or classroom lessons? Give your opinion with reasons and an example.",
    prompt: "オンライン授業{じゅぎょう}と教室{きょうしつ}での授業{じゅぎょう}、どちらがいいと思{おも}いますか。理由{りゆう}と例{れい}を挙{あ}げて、意見{いけん}を述{の}べてください。",
  },
  {
    id: "n2-deadline", level: "N2", kind: "interaction", title: "Ask for more time at work", minSeconds: 10,
    canDo: "Can explain a problem to a colleague politely, apologise and propose a solution.",
    instructions: "A colleague asks for meeting documents today. You can't finish them today: apologise, explain why, and say when you can send them.",
    speaker: "Colleague", prompt: "明日{あした}の会議{かいぎ}の資料{しりょう}、今日中{きょうじゅう}に送{おく}ってもらえますか。",
  },
  // Each further N2 task practises one unit's theme (docs/curriculum/blueprint-n2.json).
  {
    id: "n2-read-closing", level: "N2", kind: "read_aloud", title: "Read aloud: a shop's closing notice", minSeconds: 8,
    canDo: "Can read aloud a formal notice with appropriate pauses and polite intonation.",
    instructions: "Read the notice aloud as if announcing it to customers.",
    passage: "当店{とうてん}は、建物{たてもの}の工事{こうじ}に際{さい}して、三月{さんがつ}末{まつ}をもちまして閉店{へいてん}いたします。五十年{ごじゅうねん}にわたってご利用{りよう}いただいた皆様{みなさま}に、心{こころ}よりお礼{れい}を申{もう}し上{あ}げます。",
  },
  {
    id: "n2-read-fishing", level: "N2", kind: "read_aloud", title: "Read aloud: a fishing town", minSeconds: 8,
    canDo: "Can read aloud a short feature article clearly, with natural rhythm across longer sentences.",
    instructions: "Read the passage aloud at a natural pace.",
    passage: "最近{さいきん}は気候{きこう}が変{か}わったせいで、魚{さかな}がとれない日{ひ}が増{ふ}えた。経験{けいけん}のある漁師{りょうし}でさえ、魚{さかな}がどこにいるか分{わ}からないそうだ。それでも、町{まち}の人{ひと}たちは希望{きぼう}を捨{す}てていない。",
  },
  {
    id: "n2-turning-point", level: "N2", kind: "production", title: "A turning point in your life", minSeconds: 20,
    canDo: "Can describe a change in their life in detail, saying how things developed and what it led to.",
    instructions: "Talk about a turning point in your life: what happened, how you changed, and what it led to.",
    prompt: "あなたの人生{じんせい}の転機{てんき}について話{はな}してください。何{なに}があって、それをきっかけに自分{じぶん}がどう変{か}わったかを説明{せつめい}してください。",
  },
  {
    id: "n2-cant-stop", level: "N2", kind: "production", title: "A habit you can't stop", minSeconds: 20,
    canDo: "Can explain a personal habit, the reasons behind it and its effects, with some self-reflection.",
    instructions: "Talk about a habit you know you should stop but can't: why you do it, and what you could do about it.",
    prompt: "やめたいと思{おも}っているのに、やめられない習慣{しゅうかん}はありますか。どうしてやめられないのか、どうすればいいと思{おも}うかを話{はな}してください。",
  },
  {
    id: "n2-two-sides", level: "N2", kind: "production", title: "Smartphones: two sides", minSeconds: 20,
    canDo: "Can weigh the advantages and disadvantages of a familiar issue and reach a conclusion.",
    instructions: "Discuss the good and bad sides of smartphones, then give your own conclusion.",
    prompt: "スマートフォンは便利{べんり}な反面{はんめん}、問題{もんだい}もあると言{い}われています。良{よ}い点{てん}と悪{わる}い点{てん}を挙{あ}げて、あなたの意見{いけん}をまとめてください。",
  },
  {
    id: "n2-childhood-place", level: "N2", kind: "production", title: "A place from your childhood", minSeconds: 20,
    canDo: "Can describe memories vividly, comparing how a place used to be with how it is now.",
    instructions: "Describe a place you often went to as a child: what you used to do there, and how it has changed.",
    prompt: "子{こ}どものころ、よく行{い}った場所{ばしょ}について話{はな}してください。そこで何{なに}をしたものか、今{いま}はどう変{か}わったかを説明{せつめい}してください。",
  },
  {
    id: "n2-cant-accept", level: "N2", kind: "interaction", title: "Turn down a customer's request", minSeconds: 10,
    canDo: "Can refuse a request politely in a service situation, explain the reason and offer an alternative.",
    instructions: "You work at a hotel. A guest asks you to keep their luggage, but you can't today: refuse politely, explain why, and suggest another option.",
    speaker: "Guest", prompt: "すみません、チェックアウトの後{あと}、夜{よる}まで荷物{にもつ}を預{あず}かってもらえませんか。",
  },
  {
    id: "n2-pass-message", level: "N2", kind: "interaction", title: "Pass on a phone message", minSeconds: 10,
    canDo: "Can pass on a message accurately and politely to someone senior.",
    instructions: "Your manager asks if anyone called. Ms Tanaka rang to say she will be 30 minutes late and will call back: pass on the message politely.",
    speaker: "Manager", prompt: "私{わたし}がいない間{あいだ}に、誰{だれ}かから電話{でんわ}はあった？",
  },
  {
    id: "n2-on-behalf", level: "N2", kind: "interaction", title: "Speak on your manager's behalf", minSeconds: 10,
    canDo: "Can greet visitors formally on behalf of someone else and explain the situation.",
    instructions: "Visitors arrive for a meeting, but your manager is away on business. Greet them on the manager's behalf, explain, and say how you will proceed.",
    speaker: "Visitor", prompt: "本日{ほんじつ}はよろしくお願{ねが}いします。部長{ぶちょう}さんはいらっしゃいますか。",
  },
  // ---- N1 (C1)
  {
    id: "n1-ageing-society", level: "N1", kind: "production", title: "An ageing society", minSeconds: 20,
    canDo: "Can present a structured view on a complex social issue, weighing more than one side.",
    instructions: "Give your view on how an ageing, shrinking population affects society, considering more than one side.",
    prompt: "少子高齢化{しょうしこうれいか}が社会{しゃかい}に与{あた}える影響{えいきょう}について、あなたの考{かんが}えを述{の}べてください。",
  },
  {
    id: "n1-budget", level: "N1", kind: "interaction", title: "Discuss a project budget", minSeconds: 12,
    canDo: "Can respond to a colleague's concern in a discussion, state their own position and propose an alternative.",
    instructions: "A colleague thinks the project's budget is too small. Respond with your own view and propose a way forward.",
    speaker: "Colleague", prompt: "この企画{きかく}、予算{よさん}が足{た}りないと思{おも}うんだけど、どう思{おも}う？",
  },
  {
    id: "n1-read-notice", level: "N1", kind: "read_aloud", title: "Read aloud: a closing notice", minSeconds: 10,
    canDo: "Can read aloud a formal public notice clearly and naturally.",
    instructions: "Read this theatre notice aloud, as if announcing it to an audience.",
    passage: "当劇場{とうげきじょう}は、本日{ほんじつ}の公演{こうえん}を最後{さいご}に閉館{へいかん}いたします。長{なが}い間{あいだ}のご愛顧{あいこ}に、心{こころ}より感謝{かんしゃ}申{もう}し上{あ}げます。",
  },
  {
    id: "n1-read-speech", level: "N1", kind: "read_aloud", title: "Read aloud: a graduation message", minSeconds: 12,
    canDo: "Can read aloud a formal speech with appropriate pauses and emphasis.",
    instructions: "Read the end of this graduation speech aloud, slowly and with feeling.",
    passage: "失敗{しっぱい}したら、やり直{なお}すまでです。挑戦{ちょうせん}しなければそれまでです。皆{みな}さんの今後{こんご}の活躍{かつやく}を願{ねが}ってやみません。",
  },
  {
    id: "n1-worth-seeing", level: "N1", kind: "production", title: "Recommend a work", minSeconds: 20,
    canDo: "Can give a detailed, well-supported evaluation of a film, book or work of art.",
    instructions: "Recommend a film, book or artwork you think is worth experiencing. Say what makes it special and who it suits.",
    prompt: "あなたが一見{いっけん}に値{あたい}すると思{おも}う作品{さくひん}を紹介{しょうかい}してください。",
  },
  {
    id: "n1-without-help", level: "N1", kind: "production", title: "Thanks to others", minSeconds: 20,
    canDo: "Can explain how an achievement depended on other people, in a structured way.",
    instructions: "Talk about something you achieved that would have been impossible without someone else's help.",
    prompt: "誰{だれ}かの助{たす}けなくしては、できなかったことについて話{はな}してください。",
  },
  {
    id: "n1-unique-place", level: "N1", kind: "production", title: "Only in my hometown", minSeconds: 20,
    canDo: "Can describe in detail what makes a place unique and why it matters.",
    instructions: "Describe something that can only be experienced in your hometown or a place you know well.",
    prompt: "あなたの町{まち}ならではの魅力{みりょく}について話{はな}してください。",
  },
  {
    id: "n1-regret", level: "N1", kind: "production", title: "A regret", minSeconds: 20,
    canDo: "Can talk about a past regret, what led to it and what was learned.",
    instructions: "Talk about something you never got round to doing, or wish you had done differently, and what you learned.",
    prompt: "やろうと思{おも}いながら、結局{けっきょく}やらずじまいになったことはありますか。",
  },
  {
    id: "n1-in-spite-of", level: "N1", kind: "production", title: "Against the odds", minSeconds: 20,
    canDo: "Can narrate how someone overcame difficulties, highlighting what was admirable.",
    instructions: "Tell the story of someone who achieved something in spite of great difficulties.",
    prompt: "困難{こんなん}をものともせず、何{なに}かを成{な}し遂{と}げた人{ひと}について話{はな}してください。",
  },
  {
    id: "n1-rules", level: "N1", kind: "interaction", title: "Explain a rule", minSeconds: 12,
    canDo: "Can explain a formal rule politely and firmly to someone who disagrees with it.",
    instructions: "A customer wants a refund after cancelling a hall booking. Explain the rule politely and say what you can offer.",
    speaker: "Customer", prompt: "雨{あめ}だったので予約{よやく}を取{と}り消{け}しました。料金{りょうきん}を返{かえ}してもらえませんか。",
  },
  {
    id: "n1-forced-change", level: "N1", kind: "interaction", title: "Announce a forced change", minSeconds: 12,
    canDo: "Can explain an unavoidable change to plans and handle a disappointed reaction tactfully.",
    instructions: "You organised a trip that must now be cancelled because of a typhoon. Respond to a disappointed participant and suggest an alternative.",
    speaker: "Participant", prompt: "えっ、旅行{りょこう}は中止{ちゅうし}なんですか。楽{たの}しみにしていたのに。",
  },
  {
    id: "n1-criticism", level: "N1", kind: "interaction", title: "Respond to criticism", minSeconds: 12,
    canDo: "Can respond to criticism in a meeting, acknowledging valid points and defending a position.",
    instructions: "A colleague criticises your plan as unrealistic. Acknowledge what is fair and defend the parts you believe in.",
    speaker: "Colleague", prompt: "この計画{けいかく}は、現実{げんじつ}に即{そく}していないと思{おも}います。",
  },
];

const FURIGANA = /([一-龯々〆ヶ]+)\{([ぁ-ゖー]+)\}/g;
/** Ruby markup for display. */
export const toRuby = (text: string) => text.replace(FURIGANA, "<ruby>$1<rt>$2</rt></ruby>");
/** Plain Japanese for speech services and the AI. */
export const toPlain = (text: string) => text.replace(FURIGANA, "$1");

export type SpeakingTask = Omit<TaskSource, "prompt" | "passage"> & {
  prompt?: { ruby: string; plain: string }; passage?: { ruby: string; plain: string }; maxSeconds: number;
};

const text = (value?: string) => value === undefined ? undefined : { ruby: toRuby(value), plain: toPlain(value) };

export const SPEAKING_TASKS: readonly SpeakingTask[] = TASKS.map(task => ({ ...task, prompt: text(task.prompt), passage: text(task.passage), maxSeconds: MAX_ANSWER_SECONDS }));

export const findSpeakingTask = (id: string) => SPEAKING_TASKS.find(task => task.id === id);
