// Source for N5 Unit 2. Run: node docs/curriculum/n5/sources/unit-2.cjs
// Moved here from hand-written TypeScript on 2026-12-08 (activities adapted to IRODORI Starter's Can-do sequence; see
// docs/JAPANESE-CURRICULUM.md). Vocabulary is kept word for word so saved cards still match.
const { writeUnit } = require("../../../../scripts/course-import/author.cjs");

const lessons = [
  {
    slug: "family", title: "Family & People", titleJp: "かぞく",
    objectives: ["I can introduce family members and identify people in a photograph.", "Name two people with と", "Ask who someone is with あの ひとは だれですか"],
    vocabulary: [
      ["かぞく", "kazoku", "family"], ["ちち", "chichi", "my father"], ["はは", "haha", "my mother"], ["あに", "ani", "my older brother"],
      ["あね", "ane", "my older sister"], ["おとうと", "otouto", "younger brother"], ["いもうと", "imouto", "younger sister"],
      ["ともだち", "tomodachi", "friend"], ["ひと", "hito", "person"], ["しゃしん", "shashin", "photograph"],
    ],
    forms: [["父", "ちち"], ["母", "はは"], ["人", "ひと"]],
    concept: ["Talking about your family", "Japanese has two sets of family words. ちち, はは, あに and あね are for your own family when you talk to someone outside it. For someone else's family, use the polite words: おとうさん, おかあさん.\n\nと joins two nouns: ちちと はは is my father and mother.", ["ちちと ははです。— My father and mother.", "あの ひとは だれですか。— Who is that person?", "いもうとは 8さいです。— My younger sister is eight."]],
    grammar: [
      {
        title: "Name two people with と", pattern: "N1 と N2 です。",
        explanation: "Put と between two nouns to say and. Use ちち and はは when speaking about your own parents to someone outside your family. These are not the words for calling your parents.",
        examples: [
          ["ちちと ははです。", "Chichi to haha desu.", "They are my father and mother."],
          ["あにと あねです。", "Ani to ane desu.", "They are my older brother and older sister."],
          ["おとうとと いもうとです。", "Otouto to imouto desu.", "They are my younger brother and younger sister."],
          ["ともだちと かぞくの しゃしんです。", "Tomodachi to kazoku no shashin desu.", "It is a photo of my friends and family."],
        ],
        notes: ["For someone else's parents, おとうさん (otousan) and おかあさん (okaasan) are polite choices.", "と joins nouns only, not sentences."],
      },
      {
        title: "Identify a person", pattern: "あの ひとは だれですか。",
        explanation: "Use あの ひと for that person over there, not あれ, when you talk about a person. In a family photo, point and ask だれですか. Ages use the Unit 1 pattern.",
        examples: [
          ["あの ひとは だれですか。", "Ano hito wa dare desu ka.", "Who is that person over there?"],
          ["あにです。", "Ani desu.", "My older brother."],
          ["この ひとは ともだちです。", "Kono hito wa tomodachi desu.", "This person is my friend."],
          ["いもうとは 8さいです。", "Imouto wa hassai desu.", "My younger sister is eight."],
        ],
        notes: ["この ひと and その ひと work the same way as あの ひと."],
      },
    ],
    examples: [
      ["これは かぞくの しゃしんです。", "This is a photo of my family."],
      ["ちちと ははです。", "My father and mother."],
      ["あには 20さいです。", "My older brother is 20."],
      ["この ひとは ともだちの マリアさんです。", "This person is my friend Maria."],
    ],
    dialogue: [
      ["けん", "この しゃしんは？", "アン", "かぞくです。"],
      ["けん", "だれですか。", "アン", "ちちと ははです。"],
      ["けん", "あの ひとは だれですか。", "アン", "あねです。"],
      ["マリア", "いもうとさんは なんさいですか。", "さくら", "いもうとは 8さいです。"],
    ],
    kanji: [
      ["父", "father", [["父", "ちち", "my father"], ["父母", "ふぼ", "father and mother"]], "Two crossed sticks: a father with his tools."],
      ["母", "mother", [["母", "はは", "my mother"], ["母国", "ぼこく", "home country"]], "A woman (女) with two dots: a mother feeding her child."],
      ["人", "person", [["人", "ひと", "person"], ["日本人", "にほんじん", "Japanese person"]], "Two legs walking: a person."],
    ],
    practice: [
      ["Which word means your own mother?", "はは", ["ちち", "あに", "あね"], "はは is your mother when you talk about her."],
      ["Complete: ちち ___ ははです。 (father and mother)", "と", ["か", "から", "です"], "と joins nouns: father and mother."],
      ["Translate: あねです。", "She is my older sister.", ["She is my younger sister.", "He is my older brother.", "She is my mother."], "あね means your older sister."],
      ["Ask who a person in a photograph is.", "だれですか。", ["なんさいですか。", "どこから きましたか。", "これは なんですか。"], "だれ asks about a person's identity."],
      ["Read: いもうとは 8さいです。 Who is eight?", "My younger sister", ["My older sister", "My younger brother", "My friend"], "いもうと is a younger sister; 8さい is hassai."],
      ["What does しゃしん mean?", "photograph", ["family", "friend", "person"], "しゃしん is a photo."],
    ],
    challenge: [
      ["Which means family?", "かぞく", ["くに", "なまえ", "しゃしん"], "かぞく means family."],
      ["Translate: おとうとです。", "He is my younger brother.", ["He is my father.", "She is my younger sister.", "He is my older brother."], "おとうと is younger brother."],
      ["Choose: my older brother and older sister.", "あにと あね", ["あにか あね", "あにから あね", "あにです あね"], "と joins the two family-member nouns."],
      ["You point to an adult standing far away. Ask who they are.", "あの ひとは だれですか。", ["あれは なんですか。", "あの ひとは どこですか。", "これは ほんですか。"], "あの ひと is a person over there; だれ asks who."],
      ["Read: ちちと ははです。ともだちですか。— いいえ。 Who were introduced?", "The speaker's parents", ["Two friends", "Two teachers", "The speaker's siblings"], "ちち and はは are the speaker's father and mother."],
    ],
  },
  {
    slug: "living", title: "Where I Live", titleJp: "どこに すんでいますか",
    objectives: ["I can say where I live and ask where someone lives.", "Say where you live with に すんでいます", "Connect places with の"],
    vocabulary: [
      ["すんでいます", "sunde imasu", "live / be living"], ["いえ", "ie", "house / home"], ["まち", "machi", "town"], ["とうきょう", "Toukyou", "Tokyo"],
      ["おおさか", "Oosaka", "Osaka"], ["にほん", "Nihon", "Japan"], ["ベトナム", "Betonamu", "Vietnam"], ["アパート", "apaato", "apartment / flat"],
      ["きょうと", "Kyouto", "Kyoto"],
    ],
    forms: [["日本", "にほん"]],
    concept: ["Where you live now", "Put に after the place where you live, then すんでいます. Learn すんでいます as one expression for now.\n\nThis is different from から きました, which says where you came from. の links two nouns: にほんの まち is a town in Japan.", ["とうきょうに すんでいます。— I live in Tokyo.", "どこに すんでいますか。— Where do you live?", "にほんの まち — a town in Japan"]],
    grammar: [
      {
        title: "Say where you live", pattern: "Place に すんでいます。",
        explanation: "Put に after the place where you live. This says where you live now, not where you came from. Ask with どこに すんでいますか.",
        examples: [
          ["わたしは おおさかに すんでいます。", "Watashi wa Oosaka ni sunde imasu.", "I live in Osaka."],
          ["どこに すんでいますか。", "Doko ni sunde imasu ka.", "Where do you live?"],
          ["かぞくは ベトナムに すんでいます。", "Kazoku wa Betonamu ni sunde imasu.", "My family lives in Vietnam."],
          ["アパートに すんでいます。", "Apaato ni sunde imasu.", "I live in an apartment."],
        ],
        notes: ["すんでいます comes from すむ (to live); you will learn how it is built later."],
      },
      {
        title: "Connect places with の", pattern: "N1 の N2",
        explanation: "の links two nouns. The second noun is the main thing: にほんの まち means a town in Japan. You will use the same の for belongings next.",
        examples: [
          ["おおさかは にほんの まちです。", "Oosaka wa Nihon no machi desu.", "Osaka is a city in Japan."],
          ["きょうとの いえです。", "Kyouto no ie desu.", "It is a house in Kyoto."],
          ["とうきょうの アパートに すんでいます。", "Toukyou no apaato ni sunde imasu.", "I live in an apartment in Tokyo."],
          ["ベトナムの まちです。", "Betonamu no machi desu.", "It is a town in Vietnam."],
        ],
        notes: ["The order matters: まちの にほん would mean the town's Japan."],
      },
    ],
    examples: [
      ["わたしは とうきょうに すんでいます。", "I live in Tokyo."],
      ["ははは きょうとに すんでいます。", "My mother lives in Kyoto."],
      ["わたしの いえは アパートです。", "My home is an apartment."],
      ["きょうとは にほんの まちです。", "Kyoto is a city in Japan."],
    ],
    dialogue: [
      ["たなか", "どこに すんでいますか。", "アン", "とうきょうに すんでいます。"],
      ["たなか", "かぞくは？", "アン", "ベトナムに すんでいます。"],
      ["アン", "たなかさんは？", "たなか", "おおさかの アパートに すんでいます。"],
      ["マリア", "きょうとは どこですか。", "けん", "にほんの まちです。"],
    ],
    kanji: [
      ["日", "day, sun", [["日本", "にほん", "Japan"], ["毎日", "まいにち", "every day"]], "A window with the sun shining in: a day."],
      ["本", "book; origin", [["本", "ほん", "book"], ["日本", "にほん", "Japan"]], "A tree (木) with a mark at its root: the origin, and later a book."],
    ],
    practice: [
      ["Which means town?", "まち", ["かぞく", "なまえ", "はは"], "まち means town or city."],
      ["Complete: おおさか ___ すんでいます。", "に", ["を", "か", "と"], "に marks the place where someone lives."],
      ["Translate: かぞくは ベトナムに すんでいます。", "My family lives in Vietnam.", ["My family came from Vietnam.", "My friend lives in Japan.", "My family is Vietnamese."], "すんでいます is where someone lives now."],
      ["Choose: a town in Japan.", "にほんの まち", ["にほんと まち", "にほんか まち", "まちの にほん"], "の links Japan to the main noun まち."],
      ["Ask where someone lives.", "どこに すんでいますか。", ["だれですか。", "なんさいですか。", "なまえは なんですか。"], "どこに asks in what place."],
      ["What does アパート mean?", "apartment", ["town", "house in the country", "station"], "アパート is an apartment or flat."],
    ],
    challenge: [
      ["Which is Tokyo?", "とうきょう", ["おおさか", "ベトナム", "いえ"], "とうきょう is Tokyo."],
      ["Read: おおさかに すんでいます。 Where does the speaker live?", "Osaka", ["Tokyo", "Vietnam", "Kyoto"], "に すんでいます names where someone lives."],
      ["Complete: にほん ___ まちです。 (a town in Japan)", "の", ["か", "を", "です"], "の connects the place to まち."],
      ["Choose: I live in Vietnam.", "わたしは ベトナムに すんでいます。", ["わたしは ベトナムから きました。", "わたしは ベトナムじんです。", "わたしは ベトナムですか。"], "Use に すんでいます for where you live."],
      ["Read: わたしは とうきょうに すんでいます。かぞくは ベトナムに すんでいます。 Where does the speaker live?", "Tokyo", ["Vietnam", "Osaka", "The text does not say"], "The first sentence is about わたし; the second is about かぞく."],
    ],
  },
  {
    slug: "belongings", title: "My Family & My Things", titleJp: "だれのですか",
    objectives: ["I can explain who something belongs to.", "Name the owner with の", "Ask whose something is with だれの"],
    vocabulary: [
      ["わたしの", "watashi no", "my / mine"], ["あなたの", "anata no", "your / yours"], ["だれの", "dare no", "whose"], ["かばん", "kaban", "bag"],
      ["ほん", "hon", "book"], ["かさ", "kasa", "umbrella"], ["ペン", "pen", "pen"], ["とけい", "tokei", "watch / clock"], ["さいふ", "saifu", "wallet / purse"],
      ["かぎ", "kagi", "key"],
    ],
    forms: [["本", "ほん"]],
    concept: ["Whose is it?", "Put the owner first, then の, then the thing: わたしの かばん is my bag. だれの asks whose.\n\nWhen the thing is clear, you can drop it: わたしのです means it is mine.", ["これは わたしの かさです。— This is my umbrella.", "これは だれの ペンですか。— Whose pen is this?", "わたしのです。— It's mine."]],
    grammar: [
      {
        title: "Name the owner with の", pattern: "Owner の Noun",
        explanation: "Put the owner first and the thing second: わたしの かばん is my bag. の also links family: わたしの はは. Use a person's name plus さん instead of repeating あなた.",
        examples: [
          ["これは わたしの かさです。", "Kore wa watashi no kasa desu.", "This is my umbrella."],
          ["その ほんは たなかさんの ほんです。", "Sono hon wa Tanaka-san no hon desu.", "That book is Tanaka's book."],
          ["ははの さいふです。", "Haha no saifu desu.", "It is my mother's purse."],
          ["あの とけいは せんせいのです。", "Ano tokei wa sensei no desu.", "That clock over there is the teacher's."],
        ],
        notes: ["The thing can be left out when it is clear: せんせいのです."],
      },
      {
        title: "Ask whose it is", pattern: "これは だれの Noun ですか。",
        explanation: "だれの means whose. Answer with the owner and の; if the object is clear, わたしのです means it is mine.",
        examples: [
          ["これは だれの ペンですか。", "Kore wa dare no pen desu ka.", "Whose pen is this?"],
          ["わたしのです。", "Watashi no desu.", "It is mine."],
          ["この かぎは だれのですか。", "Kono kagi wa dare no desu ka.", "Whose key is this?"],
          ["あねのです。", "Ane no desu.", "It's my older sister's."],
        ],
        notes: [],
      },
    ],
    examples: [
      ["これは わたしの かばんです。", "This is my bag."],
      ["それは あなたの かさですか。", "Is that your umbrella?"],
      ["この とけいは ちちのです。", "This watch is my father's."],
      ["さいふは だれのですか。", "Whose wallet is it?"],
    ],
    dialogue: [
      ["けん", "これは だれの かばんですか。", "アン", "あねの かばんです。"],
      ["マリア", "その ペンは あなたのですか。", "さくら", "はい、わたしのです。"],
      ["たなか", "この かぎは だれのですか。", "けん", "あ、わたしのです。ありがとうございます。"],
      ["アン", "これは けんさんの とけいですか。", "けん", "いいえ、ちがいます。ちちのです。"],
    ],
    practice: [
      ["Which means umbrella?", "かさ", ["かばん", "ほん", "ペン"], "かさ is an umbrella."],
      ["Complete: わたし ___ ほんです。", "の", ["と", "から", "か"], "の connects an owner to the thing owned."],
      ["Translate: ははの かばん", "my mother's bag", ["my mother and a bag", "my friend's bag", "my mother's name"], "はは is your mother; の links her to the bag."],
      ["Ask whose umbrella this is.", "これは だれの かさですか。", ["これは どこの かさですか。", "これは なんですか。", "だれに すんでいますか。"], "だれの asks about ownership."],
      ["Someone asks if a pen is yours. Answer yes.", "はい、わたしのです。", ["いいえ、わたしのです。", "はい、たなかさんのです。", "はい、かぞくです。"], "わたしの means mine."],
      ["What does さいふ mean?", "wallet", ["key", "watch", "bag"], "さいふ is a wallet or purse."],
    ],
    challenge: [
      ["What does だれの mean?", "whose", ["where", "how old", "what"], "Add の to だれ to ask who owns something."],
      ["Read: これは あにの ほんです。 Who owns the book?", "My older brother", ["My younger brother", "My older sister", "Tanaka"], "あに means your older brother."],
      ["Choose: Tanaka's umbrella.", "たなかさんの かさ", ["たなかさんと かさ", "かさの たなかさん", "たなかさんは かさ"], "The owner comes before の and the thing after it."],
      ["Choose the correct sentence for: That bag is mine.", "その かばんは わたしのです。", ["それ かばんは わたしのです。", "その かばんは あなたのです。", "その かばんは わたしとです。"], "その needs a noun; わたしの can stand alone."],
      ["Read: この かぎは わたしのです。その かぎは ともだちのです。 Who owns the second key?", "A friend", ["The speaker", "The speaker's father", "A teacher"], "その かぎ is the second key, linked to ともだち by の."],
    ],
  },
  {
    slug: "preferences", title: "Things I Like", titleJp: "すきな もの",
    objectives: ["I can say what food and drinks I like and politely decline something.", "Talk about likes with が すきです", "Say you do not like something, gently"],
    vocabulary: [
      ["すき", "suki", "liked / favourite"], ["たべもの", "tabemono", "food"], ["のみもの", "nomimono", "drink / beverage"], ["おちゃ", "ocha", "tea"],
      ["みず", "mizu", "water"], ["ごはん", "gohan", "cooked rice / meal"], ["にく", "niku", "meat"], ["さかな", "sakana", "fish"], ["やさい", "yasai", "vegetables"],
    ],
    forms: [["水", "みず"], ["食べ物", "たべもの"]],
    concept: ["Likes and dislikes", "Put が after the thing you like and finish with すきです. To say you do not like it, use は and すきじゃないです.\n\nIn reply to an offer, N は ちょっと… is a gentle way to decline. It does not mean you want a little.", ["やさいが すきです。— I like vegetables.", "にくは すきじゃないです。— I don't like meat.", "さかなは ちょっと…。— Fish isn't really for me."]],
    grammar: [
      {
        title: "Talk about likes", pattern: "N が すきです。 / N が すきですか。",
        explanation: "Put が after the thing you like and finish with すきです. Add か to ask. Unlike English like, すき does not take を.",
        examples: [
          ["わたしは やさいが すきです。", "Watashi wa yasai ga suki desu.", "I like vegetables."],
          ["どんな たべものが すきですか。", "Donna tabemono ga suki desu ka.", "What kind of food do you like?"],
          ["おちゃが すきです。", "Ocha ga suki desu.", "I like tea."],
          ["さかなが すきですか。", "Sakana ga suki desu ka.", "Do you like fish?"],
        ],
        notes: ["どんな means what kind of and comes before a noun."],
      },
      {
        title: "Say you do not like something, gently", pattern: "N は すきじゃないです。 / N は ちょっと…。",
        explanation: "すきじゃないです means do not like. は here contrasts one food with others. When someone offers you something, N は ちょっと… declines it softly.",
        examples: [
          ["にくは すきじゃないです。", "Niku wa suki janai desu.", "I do not like meat."],
          ["さかなは ちょっと…。", "Sakana wa chotto...", "Fish isn't really for me…"],
          ["みずは すきじゃないです。", "Mizu wa suki janai desu.", "I don't like (plain) water."],
          ["やさいは すきです。にくは ちょっと…。", "Yasai wa suki desu. Niku wa chotto...", "I like vegetables. Meat, not so much…"],
        ],
        notes: ["ちょっと… with the sentence left unfinished is the polite way; saying the negative outright can sound blunt."],
      },
    ],
    examples: [
      ["ははは さかなが すきです。", "My mother likes fish."],
      ["どんな のみものが すきですか。", "What kind of drinks do you like?"],
      ["ごはんが すきです。", "I like rice."],
      ["にくは ちょっと…。", "Meat isn't really for me…"],
    ],
    dialogue: [
      ["さくら", "どんな たべものが すきですか。", "アン", "やさいが すきです。"],
      ["さくら", "にくは？", "アン", "にくは ちょっと…。"],
      ["けん", "どんな のみものが すきですか。", "マリア", "おちゃが すきです。"],
      ["マリア", "けんさんは さかなが すきですか。", "けん", "はい、すきです。"],
    ],
    kanji: [
      ["水", "water", [["水", "みず", "water"], ["水曜日", "すいようび", "Wednesday"]], "A stream with water splashing to both sides."],
      ["食", "eat, food", [["食べ物", "たべもの", "food"], ["食堂", "しょくどう", "dining hall"]], "A lid over a bowl of good food."],
    ],
    practice: [
      ["Which means vegetables?", "やさい", ["にく", "さかな", "みず"], "やさい means vegetables."],
      ["Complete: おちゃ ___ すきです。", "が", ["を", "から", "に"], "が marks what you like in this pattern."],
      ["Translate: さかなは すきじゃないです。", "I do not like fish.", ["I like fish.", "I do not drink water.", "I like meat."], "じゃない makes the sentence negative."],
      ["Ask what kind of food someone likes.", "どんな たべものが すきですか。", ["どこに すんでいますか。", "だれの たべものですか。", "なんさいですか。"], "どんな + noun asks what kind."],
      ["You offer fish. Someone says さかなは ちょっと…。 What do they mean?", "A gentle no to the fish", ["A request for a little fish", "A strong love of fish", "A question about whose fish it is"], "Trailing off after ちょっと softens a refusal."],
      ["Which word means meat?", "にく", ["さかな", "ごはん", "やさい"], "にく is meat."],
    ],
    challenge: [
      ["Which means drink or beverage?", "のみもの", ["たべもの", "かぞく", "ひと"], "のみもの means a drink."],
      ["Read: ごはんが すきです。", "I like rice.", ["I do not like rice.", "I live in Japan.", "Whose rice is this?"], "ごはん is cooked rice or a meal."],
      ["Choose: I like tea.", "おちゃが すきです。", ["おちゃを すきです。", "おちゃに すきです。", "おちゃが すきじゃないです。"], "Use が before すきです."],
      ["Reply yes to やさいが すきですか。", "はい、すきです。", ["いいえ、すきです。", "はい、すきじゃないです。", "だれのですか。"], "When the food is understood, すきです is enough."],
      ["Read: ははは さかなが すきです。わたしは さかなは すきじゃないです。 Who likes fish?", "The speaker's mother", ["The speaker", "Both", "Neither"], "はは likes it; わたし does not."],
    ],
  },
  {
    slug: "eat-drink", title: "What I Eat and Drink", titleJp: "あさごはん",
    objectives: ["I can say what I usually eat and drink for breakfast.", "Use を with たべます and のみます", "Say how often with いつも, よく and あまり"],
    vocabulary: [
      ["あさごはん", "asagohan", "breakfast"], ["パン", "pan", "bread"], ["たまご", "tamago", "egg"], ["コーヒー", "koohii", "coffee"],
      ["たべます", "tabemasu", "eat"], ["のみます", "nomimasu", "drink"], ["いつも", "itsumo", "always / usually"], ["よく", "yoku", "often"],
      ["あまり", "amari", "not often / not much (with a negative)"],
    ],
    concept: ["What you eat and how often", "を (read o) marks what you eat or drink: パンを たべます. Change ます to ません for the negative: たべません.\n\nいつも (always) and よく (often) go before the action. あまり (not much) needs a negative verb: あまり のみません.", ["パンを たべます。— I eat bread.", "コーヒーは のみません。— I don't drink coffee.", "あまり たべません。— I don't eat it much."]],
    grammar: [
      {
        title: "Food and polite actions", pattern: "N を たべます / のみます。",
        explanation: "を is pronounced o and marks what you eat or drink. Learn たべます and のみます as polite action forms. Replace ます with ません to say do not.",
        examples: [
          ["あさごはんは パンを たべます。", "Asagohan wa pan o tabemasu.", "For breakfast, I eat bread."],
          ["コーヒーは のみません。", "Koohii wa nomimasen.", "I do not drink coffee."],
          ["みずを のみます。", "Mizu o nomimasu.", "I drink water."],
          ["にくを たべません。", "Niku o tabemasen.", "I do not eat meat."],
        ],
        notes: ["は can replace を when you contrast one food or drink with others."],
      },
      {
        title: "Say how often", pattern: "いつも / よく V-ます。 / あまり V-ません。",
        explanation: "いつも means always or usually; よく means often. Use あまり with a negative ending to say not often or not much.",
        examples: [
          ["いつも おちゃを のみます。", "Itsumo ocha o nomimasu.", "I always drink tea."],
          ["よく たまごを たべます。", "Yoku tamago o tabemasu.", "I often eat eggs."],
          ["にくは あまり たべません。", "Niku wa amari tabemasen.", "I do not eat much meat."],
          ["コーヒーは あまり のみません。", "Koohii wa amari nomimasen.", "I do not drink coffee often."],
        ],
        notes: ["あまり with a positive verb is wrong: あまり のみます ✗."],
      },
    ],
    examples: [
      ["あさごはんは なにを たべますか。", "What do you eat for breakfast?"],
      ["パンと たまごを たべます。", "I eat bread and eggs."],
      ["いつも コーヒーを のみます。", "I always drink coffee."],
      ["さかなは あまり たべません。", "I don't eat fish much."],
    ],
    dialogue: [
      ["けん", "あさごはんは なにを たべますか。", "マリア", "いつも パンを たべます。"],
      ["けん", "コーヒーを のみますか。", "マリア", "いいえ、コーヒーは あまり のみません。おちゃを のみます。"],
      ["アン", "たまごは？", "さくら", "よく たべます。"],
      ["さくら", "アンさんは？", "アン", "わたしは ごはんと さかなを たべます。"],
    ],
    reading: {
      genre: "Introduction",
      text: "わたしは アンです。ベトナムから きました。いま、とうきょうに すんでいます。\nあさごはんは いつも パンを たべます。たまごも よく たべます。コーヒーは あまり のみません。おちゃを のみます。\nちちと ははは ベトナムに すんでいます。ははは さかなが すきです。ちちは にくが すきです。",
      en: "I am Anh. I came from Vietnam. Now I live in Tokyo.\nFor breakfast I always eat bread. I often eat eggs too. I don't drink coffee much. I drink tea.\nMy father and mother live in Vietnam. My mother likes fish. My father likes meat.",
      questions: [
        ["What does Anh always eat for breakfast?", "Bread", ["Rice", "Fish", "Meat"], "あさごはんは いつも パンを たべます。"],
        { type: "true-false", statement: "Anh often drinks coffee.", answer: "false", explanation: "コーヒーは あまり のみません。" },
        { type: "gap", sentence: "ははは ___が すきです。", answers: ["さかな"], explanation: "ははは さかなが すきです。" },
        { type: "evidence", prompt: "Which sentence tells you where Anh lives now?", find: "とうきょうに すんでいます", explanation: "いま、とうきょうに すんでいます。" },
        { type: "true-false", statement: "Anh's parents live in Tokyo.", answer: "false", explanation: "ちちと ははは ベトナムに すんでいます。" },
      ],
    },
    practice: [
      ["Which word means breakfast?", "あさごはん", ["かぞく", "のみもの", "まち"], "あさごはん is breakfast."],
      ["Complete: みず ___ のみます。", "を", ["が", "の", "と"], "を marks the drink."],
      ["Choose the negative of たべます.", "たべません", ["たべです", "たべか", "たべすき"], "Replace ます with ません."],
      ["Translate: よく パンを たべます。", "I often eat bread.", ["I never eat bread.", "I always drink tea.", "I like bread."], "よく adds often."],
      ["Complete: コーヒーは あまり ___。", "のみません", ["のみます", "すきです", "です"], "あまり needs a negative verb."],
      ["What does いつも mean?", "always", ["often", "not much", "sometimes"], "いつも is always or usually."],
    ],
    challenge: [
      ["Which means drink (polite)?", "のみます", ["たべます", "すんでいます", "すき"], "のみます is the action of drinking."],
      ["Read: いつも たまごを たべます。", "I always eat eggs.", ["I sometimes drink tea.", "I do not eat eggs.", "I always eat fish."], "いつも is a regular habit; たまご is egg."],
      ["Choose: I do not drink water.", "みずを のみません。", ["みずを のみます。", "みずを たべます。", "みずに すんでいます。"], "Use のみます with its negative ません."],
      ["A friend asks なにを たべますか。 Choose a direct answer.", "パンと たまごを たべます。", ["おちゃを のみます。", "とうきょうに すんでいます。", "パンは だれのですか。"], "なにを たべますか asks what you eat."],
      ["Read: あさごはんは よく パンを たべます。コーヒーは あまり のみません。 Which is true?", "The speaker often eats bread and does not drink coffee much.", ["The speaker never eats bread.", "The speaker always drinks coffee.", "The speaker lives in Tokyo."], "よく is often; あまり … ません is not much."],
    ],
  },
  {
    slug: "review", title: "Unit 2 Review", titleJp: "ユニット2の ふくしゅう", review: true,
    objectives: ["I can understand a short introduction about family, home, belongings, and eating habits.", "Use と, の and に すんでいます together", "Keep likes (すきです) apart from habits (たべます / のみます)"],
    vocabulary: [
      ["かぞく", "kazoku", "family"], ["わたしの", "watashi no", "my / mine"], ["すんでいます", "sunde imasu", "live / be living"],
      ["すき", "suki", "liked / favourite"], ["よく", "yoku", "often"], ["あまり", "amari", "not often / not much (with a negative)"],
    ],
    concept: ["Putting Unit 2 together", "と lists people and things: ちちと はは. の links an owner or a place to a thing: あねの かばん, にほんの まち. に すんでいます says where someone lives.\n\nすきです tells what you like; たべます and のみます tell what you do. For not often, use あまり with ません.", ["ちちと ははは ベトナムに すんでいます。", "この かばんは あねのです。", "おちゃが すきです。よく おちゃを のみます。"]],
    examples: [
      ["ちちと ははは ベトナムに すんでいます。", "My father and mother live in Vietnam."],
      ["この かばんは あねのです。", "This bag is my older sister's."],
      ["おちゃが すきです。よく おちゃを のみます。", "I like tea. I often drink tea."],
      ["にくは あまり たべません。", "I don't eat much meat."],
    ],
    dialogue: [
      ["たなか", "どこに すんでいますか。", "アン", "おおさかに すんでいます。"],
      ["たなか", "あさごはんは なにを たべますか。", "アン", "パンと たまごを たべます。"],
      ["けん", "その かさは だれのですか。", "マリア", "ははのです。"],
      ["マリア", "けんさんは おちゃが すきですか。", "けん", "はい、よく のみます。"],
    ],
    reading: {
      genre: "A family photo",
      text: "これは わたしの かぞくの しゃしんです。\nこの ひとは ちちです。ちちは おおさかに すんでいます。コーヒーが すきです。\nこの ひとは あねです。あねは とうきょうの アパートに すんでいます。その かばんは あねのです。あねは やさいが すきです。にくは あまり たべません。\nこの ひとは いもうとです。いもうとは 10さいです。",
      en: "This is a photo of my family.\nThis is my father. My father lives in Osaka. He likes coffee.\nThis is my older sister. My older sister lives in an apartment in Tokyo. That bag is my older sister's. She likes vegetables. She doesn't eat much meat.\nThis is my younger sister. My younger sister is ten.",
      questions: [
        ["Where does the father live?", "Osaka", ["Tokyo", "Kyoto", "Vietnam"], "ちちは おおさかに すんでいます。"],
        ["Whose is the bag?", "The older sister's", ["The father's", "The younger sister's", "The writer's"], "その かばんは あねのです。"],
        { type: "true-false", statement: "The older sister often eats meat.", answer: "false", explanation: "にくは あまり たべません。" },
        { type: "gap", sentence: "いもうとは ___さいです。", answers: ["10"], explanation: "いもうとは 10さいです。" },
        { type: "order", prompt: "Put the people in the order the writer shows them.", steps: ["Father", "Older sister", "Younger sister"], explanation: "ちち → あね → いもうと." },
      ],
    },
    practice: [
      ["Complete: あに ___ あねです。 (older brother and older sister)", "と", ["を", "に", "か"], "と lists two nouns."],
      ["Read: この かさは ははのです。 Whose umbrella?", "My mother's", ["My father's", "My friend's", "Mine"], "ははの means your mother's."],
      ["Choose: My family lives in Japan.", "かぞくは にほんに すんでいます。", ["かぞくは にほんから きました。", "かぞくは にほんのです。", "かぞくは にほんを のみます。"], "に すんでいます describes where someone lives."],
      ["Complete: やさい ___ すきです。", "が", ["を", "に", "と"], "Use が with すきです."],
      ["Read: にくは あまり たべません。", "I don't eat much meat.", ["I always eat meat.", "I like meat.", "I never drink water."], "あまり with a negative means not much, not never."],
      ["Choose: a town in Japan.", "にほんの まち", ["にほんと まち", "まちの にほん", "にほんに まち"], "の links the place to the main noun."],
    ],
    challenge: [
      ["Which question asks whose bag it is?", "だれの かばんですか。", ["どこに すんでいますか。", "かばんが すきですか。", "かばんは なんさいですか。"], "だれの asks whose."],
      ["Choose: I often drink tea.", "よく おちゃを のみます。", ["よく おちゃを たべます。", "あまり おちゃを のみます。", "おちゃに すんでいます。"], "Tea takes のみます; よく is often."],
      ["Read: わたしは おおさかに すんでいます。ははは とうきょうに すんでいます。 Where does the mother live?", "Tokyo", ["Osaka", "Vietnam", "Not stated"], "The second sentence is about はは."],
      ["You are offered meat but would rather not. What do you say?", "にくは ちょっと…。", ["にくが すきです。", "にくを よく たべます。", "にくは だれのですか。"], "Trailing off with ちょっと softens a refusal."],
      ["Read: あねの かばんです。あねは ベトナムに すんでいます。やさいが すきです。 Choose the matching summary.", "The bag is the older sister's; she lives in Vietnam and likes vegetables.", ["The bag is the mother's; she lives in Japan.", "The younger sister owns the bag and dislikes vegetables.", "The older brother owns the bag and drinks tea."], "あねの gives the owner; に gives where she lives; が すきです gives what she likes."],
    ],
  },
];

// Unit 2's original assessment, with explanations added; question ids are unchanged.
const assessment = [
  ["family-pair", "A speaker says あにと おとうとです。 Who are these people?", "Their older and younger brothers", ["Their parents", "Their sisters", "Their friends"], "あに is an older brother and おとうと a younger brother."],
  ["family-age", "Read: いもうとは 10さいです。 Which is true?", "The younger sister is ten.", ["The older sister is ten.", "The younger brother is ten.", "The mother is ten."], "いもうと is a younger sister."],
  ["person-question", "You want to identify the person standing nearby. Which question asks who?", "この ひとは だれですか。", ["この ひとは どこですか。", "この ひとは なんさいですか。", "これは なんですか。"], "だれ asks who."],
  ["residence", "Choose: My older sister lives in Osaka.", "あねは おおさかに すんでいます。", ["あねは おおさかから きました。", "あねは おおさかが すきです。", "あねは おおさかのです。"], "に すんでいます is where someone lives."],
  ["residence-question", "Complete: どこ ___ すんでいますか。", "に", ["を", "が", "と"], "に marks the place where you live."],
  ["noun-link", "What does にほんの まち mean?", "a town in Japan", ["Japan and a town", "a town's name", "a Japanese person"], "の links Japan to the main noun まち."],
  ["ownership", "Read: その かさは ちちのです。 Who owns the umbrella?", "The speaker's father", ["The speaker's mother", "The listener", "The speaker's sister"], "ちちの means my father's."],
  ["whose", "You found a pen. Ask who owns it.", "これは だれの ペンですか。", ["これは どこですか。", "これは なんさいですか。", "これは どこの まちですか。"], "だれの asks whose."],
  ["preference", "Complete: さかな ___ すきです。", "が", ["を", "に", "から"], "すきです takes が."],
  ["dislike", "Choose: I do not like meat.", "にくは すきじゃないです。", ["にくが すきです。", "にくを たべます。", "にくを ください。"], "すきじゃないです is do not like."],
  ["soft-refusal", "Someone offers meat. You hear にくは ちょっと…。 What is the likely intention?", "Politely decline the meat", ["Ask for a small portion", "Ask whose meat it is", "Say they always eat meat"], "ちょっと… softens a refusal."],
  ["object", "Choose the correct way to say: I drink tea.", "おちゃを のみます。", ["おちゃが のみます。", "おちゃに のみます。", "おちゃを たべます。"], "を marks what you drink; tea takes のみます."],
  ["frequency", "Read: パンを よく たべます。 What does よく tell you?", "The speaker eats bread often.", ["The speaker never eats bread.", "The speaker dislikes bread.", "The speaker is asking for bread."], "よく means often."],
  ["negative-frequency", "Choose: I do not drink coffee often.", "コーヒーは あまり のみません。", ["コーヒーは あまり のみます。", "コーヒーを いつも のみます。", "コーヒーが すきです。"], "あまり goes with a negative verb."],
  ["integrated", "Read: ははは とうきょうに すんでいます。おちゃが すきです。あさごはんは よく パンを たべます。 Which summary matches?", "The mother lives in Tokyo, likes tea, and often eats bread for breakfast.", ["The mother lives in Osaka and dislikes tea.", "The father lives in Tokyo and often eats eggs.", "The mother never eats breakfast."], "Each sentence gives one fact about はは."],
];

writeUnit("N5", 2, lessons, assessment);
