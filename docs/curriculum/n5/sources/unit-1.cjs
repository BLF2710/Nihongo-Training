// Source for N5 Unit 1. Run: node docs/curriculum/n5/sources/unit-1.cjs
// Unit 1 has six content lessons and no review lesson (blueprint: has_review_lesson false). Its first lesson keeps its
// own page (pages/JapaneseHelloLessonPage.tsx); the content below feeds the vocabulary, review and reading tools.
// Moved here from hand-written TypeScript on 2026-12-08; vocabulary is kept word for word so saved cards still match.
const { writeUnit } = require("../../../../scripts/course-import/author.cjs");

const lessons = [
  {
    slug: "hello", title: "How to Say Hello", titleJp: "こんにちは",
    objectives: ["I can greet people at different times of day.", "Choose polite or casual greetings", "Say thank you, excuse me and see you"],
    vocabulary: [
      ["おはよう", "ohayou", "good morning (casual)"], ["おはようございます", "ohayou gozaimasu", "good morning (polite)"],
      ["こんにちは", "konnichiwa", "hello / good afternoon"], ["こんばんは", "konbanwa", "good evening"],
      ["ありがとう", "arigatou", "thank you (casual)"], ["ありがとうございます", "arigatou gozaimasu", "thank you (polite)"],
      ["すみません", "sumimasen", "excuse me / sorry"], ["またね", "mata ne", "see you (casual)"],
    ],
    concept: ["Greetings change with the time and the person", "Japanese greetings depend on the time of day: おはようございます in the morning, こんにちは during the day and こんばんは in the evening.\n\nThey also depend on who you are talking to. With friends, short casual forms are fine: おはよう, ありがとう, またね. With teachers and people you do not know well, use the longer polite forms: おはようございます, ありがとうございます.", ["おはようございます (morning)", "こんにちは (daytime)", "こんばんは (evening)", "ありがとう → ありがとうございます"]],
    grammar: [
      {
        title: "Greet by the time of day", pattern: "おはようございます / こんにちは / こんばんは",
        explanation: "Choose the greeting for the time: おはようございます until late morning, こんにちは for the rest of the day, and こんばんは once it is dark. Add the person's name with さん to make it warmer.",
        examples: [
          ["おはようございます。", "Ohayou gozaimasu.", "Good morning."],
          ["こんにちは。", "Konnichiwa.", "Hello. / Good afternoon."],
          ["こんばんは。", "Konbanwa.", "Good evening."],
          ["たなかさん、こんにちは。", "Tanaka-san, konnichiwa.", "Hello, Ms Tanaka."],
        ],
        notes: ["The final は in こんにちは and こんばんは is read wa.", "こんにちは is not used with your own family at home."],
      },
      {
        title: "Polite or casual", pattern: "ありがとう → ありがとうございます / おはよう → おはようございます",
        explanation: "Adding ございます makes a greeting or a thank-you polite. Use the short forms with friends and the long forms with teachers, staff and people you have just met. すみません is polite on its own; またね is only for friends.",
        examples: [
          ["ありがとうございます。", "Arigatou gozaimasu.", "Thank you. (polite)"],
          ["ありがとう。", "Arigatou.", "Thanks. (casual)"],
          ["すみません。", "Sumimasen.", "Excuse me. / Sorry."],
          ["またね。", "Mata ne.", "See you!"],
        ],
        notes: ["すみません can get someone's attention, say sorry, or even say thank you when someone has gone to trouble for you."],
      },
    ],
    examples: [
      ["おはようございます。", "Good morning."],
      ["こんばんは。", "Good evening."],
      ["ありがとうございます。", "Thank you."],
      ["すみません。", "Excuse me."],
    ],
    dialogue: [
      ["けん", "おはよう。", "さくら", "おはよう。"],
      ["マリア", "たなかさん、こんにちは。", "たなか", "こんにちは。"],
      ["アン", "すみません。", "たなか", "はい。"],
      ["さくら", "ありがとう。またね。", "けん", "またね。"],
    ],
    practice: [
      ["What does おはようございます mean?", "Good morning", ["Good evening", "Thank you", "See you"], "おはようございます means good morning."],
      ["You meet your teacher in the morning. What should you say?", "おはようございます", ["おはよう", "こんばんは", "またね"], "Use the polite greeting おはようございます with a teacher."],
      ["Which is more polite?", "ありがとうございます", ["ありがとう", "またね", "おはよう"], "ありがとうございます is the polite thank-you."],
      ["Translate: Good evening.", "こんばんは", ["こんにちは", "おはようございます", "ありがとう"], "こんばんは is the evening greeting."],
      ["How is the last は of こんにちは read?", "wa", ["ha", "ka", "na"], "In greetings like こんにちは, the final は is read wa."],
      ["You want to get a shop assistant's attention. What do you say?", "すみません", ["またね", "おはよう", "ありがとう"], "すみません politely gets someone's attention."],
    ],
    challenge: [
      ["What does すみません mean?", "Excuse me / Sorry", ["See you", "Good morning", "Thank you"], "すみません is excuse me or sorry."],
      ["You greet a friend in the morning. Choose the casual option.", "おはよう", ["おはようございます", "こんばんは", "すみません"], "おはよう is the casual morning greeting."],
      ["Which expression is a polite thank-you?", "ありがとうございます", ["ありがとう", "またね", "こんにちは"], "ございます makes it polite."],
      ["Translate: Hello / Good afternoon.", "こんにちは", ["こんばんは", "おはよう", "またね"], "こんにちは is the daytime greeting."],
      ["You leave a friend after class. What do you say?", "またね", ["おはようございます", "こんばんは", "すみません"], "またね is a casual see you."],
    ],
  },
  {
    slug: "introductions", title: "Introducing Yourself", titleJp: "じこしょうかい",
    objectives: ["I can introduce myself and ask someone's name.", "Say your name politely with は and です", "Ask someone's name", "Use はじめまして and よろしくおねがいします"],
    vocabulary: [
      ["わたし", "watashi", "I / me"], ["なまえ", "namae", "name"], ["なん", "nan", "what"], ["よろしくおねがいします", "yoroshiku onegaishimasu", "nice to meet you"],
      ["はじめまして", "hajimemashite", "how do you do (first meeting)"], ["あなた", "anata", "you"], ["〜さん", "-san", "Mr / Ms (after a name)"],
      ["こちらこそ", "kochira koso", "likewise / the pleasure is mine"],
    ],
    concept: ["A simple polite introduction", "In わたしは ___ です, は marks what you are talking about. It is pronounced wa here. です politely finishes the sentence.\n\nA first meeting usually goes: はじめまして → わたしは (name) です → よろしくおねがいします. The other person may answer こちらこそ, よろしくおねがいします.", ["わたしは たなかです。— I am Tanaka.", "なまえは なんですか。— What is your name?", "はじめまして。よろしくおねがいします。"]],
    grammar: [
      {
        title: "Introduce yourself with は and です", pattern: "A は B です。",
        explanation: "Start with who or what you are talking about, add は, then say their name or what they are. です politely finishes this kind of statement.",
        examples: [
          ["わたしは たなかです。", "Watashi wa Tanaka desu.", "I am Tanaka."],
          ["わたしは マリアです。", "Watashi wa Maria desu.", "I am Maria."],
          ["なまえは けんです。", "Namae wa Ken desu.", "My name is Ken."],
          ["はじめまして。わたしは アンです。", "Hajimemashite. Watashi wa An desu.", "How do you do? I am Anh."],
        ],
        notes: ["The topic particle は is written ha but pronounced wa.", "Never add さん to your own name: さん is for other people."],
      },
      {
        title: "Ask someone's name", pattern: "なまえは なんですか。",
        explanation: "なまえ means name and なん means what. Adding か after です makes the sentence a question. When you know the name, use it with さん instead of saying あなた.",
        examples: [
          ["なまえは なんですか。", "Namae wa nan desu ka.", "What is your name?"],
          ["おなまえは なんですか。", "Onamae wa nan desu ka.", "What is your name? (more polite)"],
          ["たなかさんですか。", "Tanaka-san desu ka.", "Are you Ms Tanaka?"],
          ["こちらこそ、よろしくおねがいします。", "Kochira koso, yoroshiku onegaishimasu.", "Likewise, nice to meet you."],
        ],
        notes: ["お before なまえ makes it more polite when asking about someone else's name.", "あなた can sound too direct; Japanese speakers prefer the person's name."],
      },
    ],
    examples: [
      ["わたしは さくらです。", "I am Sakura."],
      ["なまえは なんですか。", "What is your name?"],
      ["はじめまして。よろしくおねがいします。", "How do you do? Nice to meet you."],
      ["こちらこそ、よろしくおねがいします。", "Likewise, nice to meet you."],
    ],
    dialogue: [
      ["たなか", "こんにちは。なまえは なんですか。", "マリア", "わたしは マリアです。よろしくおねがいします。"],
      ["けん", "はじめまして。わたしは けんです。", "アン", "はじめまして。アンです。"],
      ["アン", "よろしくおねがいします。", "けん", "こちらこそ、よろしくおねがいします。"],
      ["さくら", "たなかさんですか。", "たなか", "はい、たなかです。"],
    ],
    practice: [
      ["What does わたし mean?", "I / me", ["name", "where", "teacher"], "わたし is a polite, everyday word for I."],
      ["Complete: わたしは たなか ___。", "です", ["か", "から", "ほん"], "Use です to politely say who you are."],
      ["Translate: なまえは なんですか。", "What is your name?", ["Where are you from?", "Are you a teacher?", "How old are you?"], "なまえ is name and なん is what."],
      ["You meet someone for the first time. What do you say first?", "はじめまして。", ["またね。", "こちらこそ。", "すみません。"], "はじめまして is only for a first meeting."],
      ["Choose the polite self-introduction.", "わたしは ゆきです。", ["わたしは ゆきか。", "わたしは ゆきさんです。", "ゆきから きました。"], "The pattern is わたしは + name + です, without さん on your own name."],
      ["Someone says よろしくおねがいします to you. Which reply fits?", "こちらこそ、よろしくおねがいします。", ["はじめまして。", "またね。", "ありがとう。"], "こちらこそ means likewise."],
    ],
    challenge: [
      ["What does です do here: わたしは けんです。", "Politely ends the sentence", ["Means where", "Means no", "Makes it plural"], "です is a polite sentence ending."],
      ["Which asks: What is your name?", "なまえは なんですか。", ["どこから きましたか。", "これは なんですか。", "なんさいですか。"], "Use なまえ (name), なん (what) and ですか."],
      ["Complete: わたし ___ アンです。", "は", ["か", "から", "を"], "は introduces what the sentence is about."],
      ["When do you use さん?", "After another person's name", ["After your own name", "At the end of a question", "Before a greeting"], "さん is a polite title for other people."],
      ["Translate: I am Tanaka. Nice to meet you.", "わたしは たなかです。よろしくおねがいします。", ["たなかは なんですか。", "わたしは たなかから きました。", "これは たなかですか。"], "Use the self-introduction pattern, then the polite phrase."],
    ],
  },
  {
    slug: "origin", title: "Where Are You From?", titleJp: "どこから きましたか",
    objectives: ["I can say where I am from and ask someone's origin.", "Use から きました for where you came from", "Add じん to a country for nationality"],
    vocabulary: [
      ["どこ", "doko", "where"], ["くに", "kuni", "country"], ["にほん", "Nihon", "Japan"], ["ベトナム", "Betonamu", "Vietnam"],
      ["アメリカ", "Amerika", "United States"], ["かんこく", "Kankoku", "Korea"], ["〜じん", "-jin", "person of a nationality"],
      ["ちゅうごく", "Chuugoku", "China"], ["イギリス", "Igirisu", "the United Kingdom"], ["きました", "kimashita", "came"],
    ],
    concept: ["Where you come from", "から means from. Put it after a country or place: ベトナムから きました — I came from Vietnam.\n\nTo say your nationality, add じん to the country: ベトナムじん, にほんじん. Use the same は … です pattern as your self-introduction.", ["どこから きましたか。— Where are you from?", "ベトナムから きました。— I came from Vietnam.", "わたしは ベトナムじんです。— I am Vietnamese."]],
    grammar: [
      {
        title: "Say where you come from", pattern: "Place + から きました。",
        explanation: "から means from. Put it after a country or place, then add きました to say where you came from. Ask with どこから きましたか.",
        examples: [
          ["ベトナムから きました。", "Betonamu kara kimashita.", "I came from Vietnam."],
          ["どこから きましたか。", "Doko kara kimashita ka.", "Where are you from?"],
          ["アメリカから きました。", "Amerika kara kimashita.", "I came from the United States."],
          ["マリアさんは イギリスから きました。", "Maria-san wa Igirisu kara kimashita.", "Maria came from the UK."],
        ],
        notes: ["どこ means where. In an introduction, this question asks about your origin."],
      },
      {
        title: "Say your nationality", pattern: "わたしは Country + じんです。",
        explanation: "Add じん to a country name to describe someone's nationality. Use the same は … です pattern as your self-introduction.",
        examples: [
          ["わたしは ベトナムじんです。", "Watashi wa Betonamu-jin desu.", "I am Vietnamese."],
          ["わたしは にほんじんです。", "Watashi wa Nihon-jin desu.", "I am Japanese."],
          ["けんさんは かんこくじんですか。", "Ken-san wa Kankoku-jin desu ka.", "Is Ken Korean?"],
          ["リンさんは ちゅうごくじんです。", "Rin-san wa Chuugoku-jin desu.", "Lin is Chinese."],
        ],
        notes: ["Coming from a place and having its nationality are different ideas; choose the pattern that matches what you mean.", "For the UK, people usually say イギリスじん."],
      },
    ],
    examples: [
      ["わたしは にほんじんです。", "I am Japanese."],
      ["アメリカから きました。", "I came from the United States."],
      ["くには どこですか。", "Which country are you from?"],
      ["リンさんは ちゅうごくから きました。", "Lin came from China."],
    ],
    dialogue: [
      ["たなか", "どこから きましたか。", "アン", "ベトナムから きました。"],
      ["アン", "たなかさんは にほんじんですか。", "たなか", "はい、にほんじんです。"],
      ["けん", "くには どこですか。", "マリア", "イギリスです。"],
      ["マリア", "けんさんは かんこくから きましたか。", "けん", "いいえ、にほんじんです。"],
    ],
    practice: [
      ["What does どこ mean?", "where", ["who", "what", "yes"], "どこ asks about a place."],
      ["Complete: ベトナム ___ きました。", "から", ["は", "です", "か"], "から shows the place you came from."],
      ["Translate: I am Vietnamese.", "わたしは ベトナムじんです。", ["わたしは ベトナムからです。", "ベトナムは なんですか。", "ベトナムですか。"], "Add じん to a country for nationality."],
      ["Someone asks どこから きましたか。 Choose a fitting answer.", "にほんから きました。", ["なまえは なんですか。", "はい、ほんです。", "わたしは 10さいです。"], "Answer with a place + から きました."],
      ["Which country is イギリス?", "the United Kingdom", ["the United States", "China", "Korea"], "イギリス is the UK."],
      ["What does きました mean?", "came", ["went", "is", "lives"], "きました is the past of come."],
    ],
    challenge: [
      ["What does くに mean?", "country", ["book", "name", "person"], "くに means country."],
      ["Choose: Where are you from?", "どこから きましたか。", ["なまえは なんですか。", "これは なんですか。", "なんさいですか。"], "どこ is where; から is from."],
      ["Complete: わたしは かんこく ___ です。", "じん", ["から", "か", "ほん"], "かんこくじん means Korean person."],
      ["Read: リンさんは ちゅうごくから きました。 What do you learn?", "Lin came from China.", ["Lin is going to China.", "Lin is Japanese.", "Lin lives in Korea."], "ちゅうごく is China; から きました is came from."],
      ["Translate: I came from Japan.", "にほんから きました。", ["にほんは きました。", "にほんじん なんですか。", "どこ にほんですか。"], "Place + から + きました is the pattern."],
    ],
  },
  {
    slug: "questions", title: "Basic Questions", titleJp: "しつもん",
    objectives: ["I can ask and answer simple yes-or-no questions.", "Make a polite question with か", "Answer はい / いいえ, そうです / ちがいます", "Ask what and who"],
    vocabulary: [
      ["はい", "hai", "yes"], ["いいえ", "iie", "no"], ["なん", "nan", "what"], ["だれ", "dare", "who"], ["これ", "kore", "this"], ["それ", "sore", "that"],
      ["ほん", "hon", "book"], ["そうです", "sou desu", "that's right"], ["ちがいます", "chigaimasu", "that's wrong / no, it isn't"], ["ノート", "nooto", "notebook"],
    ],
    concept: ["Making a polite question", "Adding か after です turns a polite statement into a question. Listen for the rising tone too.\n\nTo answer, はい means yes and いいえ means no. そうです (that's right) and ちがいます (that's not right) are common short answers.", ["これは ほんです。— This is a book.", "これは ほんですか。— Is this a book?", "はい、そうです。/ いいえ、ちがいます。"]],
    grammar: [
      {
        title: "Turn a statement into a polite question", pattern: "A は B ですか。",
        explanation: "Add か after です to ask a polite question. Answer with はい or いいえ, often followed by そうです or ちがいます.",
        examples: [
          ["これは ほんですか。", "Kore wa hon desu ka.", "Is this a book?"],
          ["はい、ほんです。", "Hai, hon desu.", "Yes, it is a book."],
          ["はい、そうです。", "Hai, sou desu.", "Yes, that's right."],
          ["いいえ、ちがいます。ノートです。", "Iie, chigaimasu. Nooto desu.", "No, it isn't. It's a notebook."],
        ],
        notes: ["Japanese questions do not change word order: just add か.", "A question mark is not needed after か."],
      },
      {
        title: "Ask what or who", pattern: "これは なんですか。 / だれですか。",
        explanation: "Use なん to ask what something is and だれ to ask who someone is. これ means this, near you; それ means that, near the listener.",
        examples: [
          ["これは なんですか。", "Kore wa nan desu ka.", "What is this?"],
          ["それは ノートです。", "Sore wa nooto desu.", "That is a notebook."],
          ["それは だれですか。", "Sore wa dare desu ka.", "Who is that?"],
          ["けんさんです。", "Ken-san desu.", "It's Ken."],
        ],
        notes: ["You already met どこ (where) in Lesson 3."],
      },
    ],
    examples: [
      ["これは なんですか。", "What is this?"],
      ["それは ほんです。", "That is a book."],
      ["マリアさんですか。— はい、そうです。", "Are you Maria? — Yes, that's right."],
      ["これは ノートですか。— いいえ、ちがいます。", "Is this a notebook? — No, it isn't."],
    ],
    dialogue: [
      ["けん", "これは ほんですか。", "さくら", "はい、ほんです。"],
      ["さくら", "それは なんですか。", "けん", "ノートです。"],
      ["マリア", "たなかさんですか。", "アン", "いいえ、ちがいます。アンです。"],
      ["アン", "あの、だれですか。", "マリア", "けんさんです。"],
    ],
    practice: [
      ["What does はい mean?", "yes", ["no", "where", "book"], "はい is yes."],
      ["Which makes a polite question?", "これは ほんですか。", ["これは ほんです。", "これは ほんから。", "これは ほんは。"], "Add か after です."],
      ["Translate: What is this?", "これは なんですか。", ["これは ほんですか。", "それは なんです。", "だれは これですか。"], "これ is this; なん is what."],
      ["You are asked if this is a book, and it is not. Reply:", "いいえ、ちがいます。", ["はい、そうです。", "どこですか。", "だれですか。"], "ちがいます means that's not right."],
      ["What does だれ ask about?", "who", ["where", "what", "age"], "だれ means who."],
      ["What does そうです mean?", "That's right.", ["That's wrong.", "Who is it?", "Thank you."], "そうです agrees with what was said."],
    ],
    challenge: [
      ["What does それ mean?", "that (near the listener)", ["this", "where", "country"], "それ is that, usually near the listener."],
      ["Complete: これは なん ___。", "ですか", ["です", "から", "じん"], "Use ですか for a polite question."],
      ["Translate: That is a notebook.", "それは ノートです。", ["それは ノートですか。", "これは ほんです。", "ノートは それですか。"], "それ is that and です makes a statement."],
      ["A teacher asks これは ほんですか。 It is a book. Reply:", "はい、そうです。", ["いいえ、ちがいます。", "どこから きました。", "なまえは なん。"], "はい confirms the question."],
      ["Which asks: Who is that?", "それは だれですか。", ["それは なんですか。", "これは ほんです。", "どこから きましたか。"], "だれ asks who."],
    ],
  },
  {
    slug: "numbers-age", title: "Numbers & Age", titleJp: "かずと とし",
    objectives: ["I can count to ten and say how old I am.", "Recognise 1–10", "Ask and say age with なんさい and さい"],
    vocabulary: [
      ["いち", "ichi", "one"], ["に", "ni", "two"], ["さん", "san", "three"], ["よん", "yon", "four"], ["ご", "go", "five"], ["ろく", "roku", "six"],
      ["なな", "nana", "seven"], ["はち", "hachi", "eight"], ["きゅう", "kyuu", "nine"], ["じゅう", "juu", "ten"], ["なんさい", "nansai", "how old"], ["さい", "sai", "years old"],
    ],
    concept: ["Asking age", "Use なんさいですか to ask How old are you? To answer, add さい after the number: 20さいです.\n\nNumbers above ten are built from these: 11 is じゅういち, 20 is にじゅう. Some readings change before さい (8さい is はっさい, 10さい is じゅっさい), and the number is usually written in digits.", ["なんさいですか。— How old are you?", "わたしは 20さいです。— I am 20 years old.", "1 いち・2 に・3 さん … 10 じゅう"]],
    grammar: [
      {
        title: "Numbers one to ten", pattern: "いち・に・さん・よん・ご・ろく・なな・はち・きゅう・じゅう",
        explanation: "These are the basic numbers. 4 and 7 also have the readings し and しち, and 9 can be く, but よん, なな and きゅう are the safest when you count.",
        examples: [
          ["いち、に、さん。", "Ichi, ni, san.", "One, two, three."],
          ["よん、ご、ろく。", "Yon, go, roku.", "Four, five, six."],
          ["なな、はち、きゅう、じゅう。", "Nana, hachi, kyuu, juu.", "Seven, eight, nine, ten."],
          ["じゅういち。", "Juuichi.", "Eleven."],
        ],
        notes: ["Above ten, put the numbers together: じゅう + いち = 11, に + じゅう = 20."],
      },
      {
        title: "Asking and saying age", pattern: "なんさいですか。 / Number + さいです。",
        explanation: "なんさい asks how many years old. Answer with the number plus さい and です.",
        examples: [
          ["なんさいですか。", "Nansai desu ka.", "How old are you?"],
          ["わたしは 20さいです。", "Watashi wa nijussai desu.", "I am 20 years old."],
          ["けんさんは 19さいです。", "Ken-san wa juukyuu-sai desu.", "Ken is 19."],
          ["マリアさんは なんさいですか。", "Maria-san wa nansai desu ka.", "How old is Maria?"],
        ],
        notes: ["Asking an adult's age can feel personal; it is common among students.", "Twenty years old also has a special word, はたち."],
      },
    ],
    examples: [
      ["わたしは 8さいです。", "I am eight years old."],
      ["10さいです。", "(I am) ten years old."],
      ["アンさんは 18さいです。", "Anh is eighteen."],
      ["なんさいですか。", "How old are you?"],
    ],
    dialogue: [
      ["さくら", "なんさいですか。", "マリア", "わたしは 20さいです。"],
      ["マリア", "さくらさんは？", "さくら", "19さいです。"],
      ["けん", "いち、に、さん…。", "アン", "よん、ご、ろく！"],
      ["たなか", "アンさんは 18さいですか。", "アン", "はい、そうです。"],
    ],
    reading: {
      genre: "Self-introductions",
      text: "はじめまして。わたしは マリアです。アメリカから きました。アメリカじんです。20さいです。よろしくおねがいします。\nはじめまして。わたしは ミンです。ベトナムから きました。ベトナムじんです。わたしは 18さいです。よろしくおねがいします。",
      en: "How do you do? I am Maria. I came from the United States. I am American. I am 20. Nice to meet you.\nHow do you do? I am Minh. I came from Vietnam. I am Vietnamese. I am 18. Nice to meet you.",
      questions: [
        ["Where did Maria come from?", "The United States", ["Vietnam", "Japan", "Korea"], "アメリカから きました。"],
        ["How old is Minh?", "18", ["20", "8", "10"], "わたしは 18さいです。"],
        { type: "true-false", statement: "Minh is Japanese.", answer: "false", explanation: "ミンさんは ベトナムじんです。" },
        { type: "gap", sentence: "マリアさんは ___から きました。", answers: ["アメリカ"], explanation: "マリア: アメリカから きました。" },
        { type: "true-false", statement: "Maria and Minh are the same age.", answer: "false", explanation: "マリア is 20 and ミン is 18." },
      ],
    },
    practice: [
      ["What is 7 in Japanese?", "なな", ["はち", "よん", "きゅう"], "なな is seven."],
      ["What does なんさい mean?", "how old", ["what name", "where from", "what is this"], "さい means years old."],
      ["Complete: わたしは 10 ___ です。", "さい", ["から", "じん", "か"], "Number + さい gives an age."],
      ["Translate: How old are you?", "なんさいですか。", ["なまえは なんですか。", "どこから きましたか。", "これは なんですか。"], "なんさい asks age."],
      ["Which number is きゅう?", "9", ["6", "4", "10"], "きゅう is nine."],
      ["What is じゅういち?", "11", ["10", "12", "21"], "じゅう + いち = 11."],
    ],
    challenge: [
      ["What is 10 in Japanese?", "じゅう", ["じん", "じょ", "じゅ"], "じゅう is ten."],
      ["Complete: なんさい ___。", "ですか", ["です", "から", "は"], "Ask politely with ですか."],
      ["Translate: I am 20 years old.", "わたしは 20さいです。", ["わたしは 20じんです。", "20さいですか。", "なんさい 20です。"], "Use the わたしは … です pattern with さい."],
      ["A friend says わたしは 8さいです. How old are they?", "8", ["18", "80", "10"], "The numeral 8 is shown; はっさい is eight years old."],
      ["Which reply fits なんさいですか。", "わたしは 10さいです。", ["わたしは にほんです。", "これは ほんです。", "いいえ、なまえです。"], "Reply with an age + さいです."],
    ],
  },
  {
    slug: "demonstratives", title: "This, That & Those", titleJp: "これ・それ・あれ",
    objectives: ["I can point to things and people near and far.", "Use これ, それ and あれ", "Use この, その and あの before a noun", "Describe simple objects politely"],
    vocabulary: [
      ["これ", "kore", "this"], ["それ", "sore", "that"], ["あれ", "are", "that over there"], ["この", "kono", "this + noun"], ["その", "sono", "that + noun"],
      ["あの", "ano", "that over there + noun"], ["ほん", "hon", "book"], ["かばん", "kaban", "bag"], ["ひと", "hito", "person"], ["せんせい", "sensei", "teacher"],
    ],
    concept: ["A word by itself, or before a noun", "これ・それ・あれ can stand by themselves: これは ほんです. この・その・あの must come before a noun: この ほん. Think this one versus this book.\n\nこ- is near the speaker, そ- is near the listener, and あ- is far from both.", ["それは かばんです。— That is a bag.", "あの ひとは せんせいです。— That person over there is a teacher.", "こ (near me) / そ (near you) / あ (over there)"]],
    grammar: [
      {
        title: "Point with これ, それ and あれ", pattern: "これ / それ / あれ は N です。",
        explanation: "これ is near you, それ is near the listener, and あれ is far from both. They stand on their own, followed by は.",
        examples: [
          ["これは ほんです。", "Kore wa hon desu.", "This is a book."],
          ["それは かばんです。", "Sore wa kaban desu.", "That is a bag."],
          ["あれは なんですか。", "Are wa nan desu ka.", "What is that over there?"],
          ["あれは せんせいの かばんです。", "Are wa sensei no kaban desu.", "That over there is the teacher's bag."],
        ],
        notes: ["Pointing at a person with あれ is rude: say あの ひと instead.", "の in せんせいの means the teacher's; you will practise it in Unit 2."],
      },
      {
        title: "Put この, その or あの before a noun", pattern: "この / その / あの + N",
        explanation: "この, その and あの cannot stand alone; a noun must follow them. この ほん is this book, あの ひと is that person over there.",
        examples: [
          ["この ほんは なんですか。", "Kono hon wa nan desu ka.", "What is this book?"],
          ["その かばんは なんですか。", "Sono kaban wa nan desu ka.", "What is that bag?"],
          ["あの ひとは せんせいです。", "Ano hito wa sensei desu.", "That person over there is a teacher."],
          ["あの ひとは だれですか。", "Ano hito wa dare desu ka.", "Who is that person over there?"],
        ],
        notes: ["この は … is wrong: この always needs its noun."],
      },
    ],
    examples: [
      ["これは ほんです。", "This is a book."],
      ["その かばんは なんですか。", "What is that bag?"],
      ["あの ひとは せんせいです。", "That person over there is a teacher."],
      ["あれは なんですか。", "What is that over there?"],
    ],
    dialogue: [
      ["アン", "これは なんですか。", "けん", "これは かばんです。"],
      ["けん", "あの ひとは だれですか。", "アン", "たなかせんせいです。"],
      ["マリア", "その ほんは なんですか。", "さくら", "にほんごの ほんです。"],
      ["さくら", "あれは なんですか。", "マリア", "あれも かばんです。"],
    ],
    reading: {
      genre: "Photo captions",
      text: "この ひとは マリアさんです。マリアさんは アメリカじんです。20さいです。\nその ひとは ミンさんです。ミンさんは ベトナムから きました。\nあの ひとは せんせいです。なまえは たなかです。たなかせんせいは にほんじんです。",
      en: "This person is Maria. Maria is American. She is 20.\nThat person is Minh. Minh came from Vietnam.\nThat person over there is the teacher. Her name is Tanaka. Ms Tanaka is Japanese.",
      questions: [
        ["What is the teacher's name?", "Tanaka", ["Maria", "Minh", "Ken"], "なまえは たなかです。"],
        { type: "true-false", statement: "Minh came from Vietnam.", answer: "true", explanation: "ミンさんは ベトナムから きました。" },
        { type: "true-false", statement: "Maria is the teacher.", answer: "false", explanation: "あの ひとは せんせいです。なまえは たなかです。" },
        { type: "gap", sentence: "あの ひとは ___です。", answers: ["せんせい"], explanation: "あの ひとは せんせいです。" },
        { type: "order", prompt: "Put the people in the order the captions describe them.", steps: ["Maria", "Minh", "Ms Tanaka"], explanation: "この → その → あの." },
      ],
    },
    practice: [
      ["What does あれ mean?", "that over there", ["this", "that near you", "who"], "あれ points to something away from both speakers."],
      ["Complete: この ___ は ほんです。", "ほん", ["これ", "です", "か"], "この must be followed by a noun."],
      ["Which is correct?", "これは ほんです。", ["この は ほんです。", "これ ほんです。", "このです ほん。"], "これ can stand by itself; use は before the description."],
      ["Translate: That is a bag.", "それは かばんです。", ["そのは かばんです。", "あれ かばんですか。", "これは かばんです。"], "それ is that; かばん is bag."],
      ["Choose the phrase for that person over there.", "あの ひと", ["あれ ひと", "そのです", "これ ひと"], "あの must come before the noun ひと."],
      ["The object is near the listener, not you. Which word do you use?", "それ", ["これ", "あれ", "この"], "そ- words point near the listener."],
    ],
    challenge: [
      ["Which word must come before a noun?", "この", ["これ", "それ", "あれ"], "この is used as この + noun."],
      ["Complete: ___ は せんせいです。 (That person over there is a teacher.)", "あの ひと", ["あれ", "この", "その"], "Use あの ひと for a person, not あれ."],
      ["Translate: What is this book?", "この ほんは なんですか。", ["これは ほん です。", "このは ほんですか。", "ほん このです。"], "この comes directly before ほん."],
      ["You are holding a book. Which question is natural?", "これは なんですか。", ["このは なんですか。", "あの なんですか。", "それ ですか。"], "Use これ by itself for something in your hand."],
      ["Choose the meaning of あの ひとは せんせいです。", "That person over there is a teacher.", ["This teacher is a person.", "Is that a teacher?", "Who is this book?"], "あの ひと is that person over there; せんせい is teacher."],
    ],
  },
];

// Unit 1's original assessment, with explanations added; question ids are unchanged.
const assessment = [
  ["greeting-evening", "You arrive in the evening. Which greeting fits?", "こんばんは。", ["おはようございます。", "ありがとうございます。", "またね。"], "こんばんは is the evening greeting."],
  ["polite-thanks", "Someone you do not know well helps you. Choose a polite thank-you.", "ありがとうございます。", ["おはよう。", "こんばんは。", "よろしくおねがいします。"], "ございます makes the thank-you polite."],
  ["get-attention", "You want to get someone's attention politely before asking a question. Choose the expression.", "すみません。", ["またね。", "はい。", "いいえ。"], "すみません politely gets attention."],
  ["introduction-reading", "Read: わたしは マリアです。なまえは なんですか。 What is Maria doing?", "Introducing herself and asking a name", ["Asking someone's age", "Saying where she comes from", "Asking what an object is"], "She gives her name, then asks なまえは なんですか."],
  ["topic-sound", "In わたしは さくらです, how is は pronounced?", "wa", ["ha", "ka", "na"], "The topic particle は is read wa."],
  ["origin-reading", "Read: アメリカから きました。 What does the speaker tell you?", "They came from the United States", ["They are twenty years old", "Their name is Amerika", "They are holding a book"], "から きました tells where someone came from."],
  ["nationality-reading", "Read: わたしは かんこくじんです。 What does this mean?", "I am Korean", ["I came from Vietnam", "I am Japanese", "Where is Korea?"], "かんこく + じん: a Korean person."],
  ["question-ending", "Complete the polite question: それは ほんです___。", "か", ["から", "じん", "は"], "か after です makes a question."],
  ["question-person", "Which question word asks about a person's identity?", "だれ", ["どこ", "なん", "なんさい"], "だれ means who."],
  ["negative-reply", "Someone asks これは ほんですか。 The object is a bag. Which short reply fits?", "いいえ。", ["はい。", "こんにちは。", "またね。"], "いいえ means no."],
  ["numbers-reading", "Which pair means four and nine?", "よん・きゅう", ["ろく・なな", "さん・はち", "ご・じゅう"], "よん is four and きゅう is nine."],
  ["age-reading", "Read: なんさいですか。— わたしは 20さいです。 What did you learn?", "The person is twenty years old", ["The person's name", "The person's nationality", "Where the person came from"], "20さい: twenty years old."],
  ["distant-object", "You point to an object far from both you and your listener. Which word means that one over there?", "あれ", ["それ", "これ", "この"], "あ- words point far from both speakers."],
  ["this-bag", "Choose the correct phrase for this bag.", "この かばん", ["これ かばん", "その かばん", "あの かばん"], "この + noun means this …."],
  ["combined-reading", "Read: あの ひとは せんせいです。 Choose the meaning.", "That person over there is a teacher", ["That person over there is a student", "Is this a book?", "Where is that bag?"], "あの ひと is that person over there; せんせい is teacher."],
];

writeUnit("N5", 1, lessons, assessment);
