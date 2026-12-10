// Source for N5 Unit 3. Run: node docs/curriculum/n5/sources/unit-3.cjs
// Moved here from hand-written TypeScript on 2026-12-08 (activities adapted to IRODORI Starter's Can-do sequence; see
// docs/JAPANESE-CURRICULUM.md). Vocabulary is kept word for word so saved cards still match.
const { writeUnit } = require("../../../../scripts/course-import/author.cjs");

const lessons = [
  {
    slug: "ordering", title: "Ordering Food", titleJp: "ちゅうもん",
    objectives: ["I can politely order simple food and drinks.", "Order with おねがいします and ください", "Order one or two portions"],
    vocabulary: [
      ["レストラン", "resutoran", "restaurant"], ["みせ", "mise", "shop / restaurant"], ["メニュー", "menyuu", "menu"], ["カレー", "karee", "curry"],
      ["うどん", "udon", "udon noodles"], ["おねがいします", "onegaishimasu", "please (a polite request)"], ["ください", "kudasai", "please give me"],
      ["ひとつ", "hitotsu", "one item / portion"], ["ふたつ", "futatsu", "two items / portions"],
    ],
    concept: ["Ordering politely", "Name the item, then say おねがいします or ください. With ください, を can mark the item; in short orders it is often left out.\n\nAdd ひとつ (one) or ふたつ (two) after the item to say how many.", ["うどん、おねがいします。— Udon, please.", "みずを ください。— Water, please.", "カレー、ふたつ おねがいします。— Two curries, please."]],
    grammar: [
      {
        title: "Order politely", pattern: "N、おねがいします。 / N を ください。",
        explanation: "Name the item, then say おねがいします or ください. These patterns ask for something; they do not say you are eating it.",
        examples: [
          ["うどん、おねがいします。", "Udon, onegaishimasu.", "Udon, please."],
          ["みずを ください。", "Mizu o kudasai.", "Water, please."],
          ["メニューを ください。", "Menyuu o kudasai.", "The menu, please."],
          ["おちゃ、おねがいします。", "Ocha, onegaishimasu.", "Tea, please."],
        ],
        notes: ["おねがいします sounds a little softer than ください."],
      },
      {
        title: "Order one or two portions", pattern: "N、ひとつ / ふたつ ください。",
        explanation: "Use ひとつ for one and ふたつ for two in simple orders. These general counts are different from ages; other counters come later.",
        examples: [
          ["カレー、ふたつ おねがいします。", "Karee, futatsu onegaishimasu.", "Two curries, please."],
          ["うどん、ひとつ ください。", "Udon, hitotsu kudasai.", "One udon, please."],
          ["コーヒー、ひとつ おねがいします。", "Koohii, hitotsu onegaishimasu.", "One coffee, please."],
          ["カレー、ひとつと うどん、ひとつ ください。", "Karee, hitotsu to udon, hitotsu kudasai.", "One curry and one udon, please."],
        ],
        notes: ["The number comes after the item: カレー、ふたつ."],
      },
    ],
    examples: [
      ["すみません、メニューを ください。", "Excuse me, the menu please."],
      ["カレー、ひとつ おねがいします。", "One curry, please."],
      ["この みせの うどんが すきです。", "I like this restaurant's udon."],
      ["みず、ふたつ ください。", "Two waters, please."],
    ],
    dialogue: [
      ["アン", "すみません、メニューを ください。", "みせの ひと", "はい、どうぞ。"],
      ["アン", "カレー、ひとつ おねがいします。", "みせの ひと", "はい、カレー、ひとつですね。"],
      ["けん", "うどん、ふたつ ください。", "みせの ひと", "はい。"],
      ["マリア", "みずを ください。", "みせの ひと", "はい、どうぞ。"],
    ],
    practice: [
      ["Which word means menu?", "メニュー", ["みせ", "いえ", "かぞく"], "メニュー is a menu."],
      ["Choose a polite request for water.", "みずを ください。", ["みずを たべます。", "みずに すんでいます。", "みずの かぞくです。"], "N を ください asks for an item."],
      ["How many portions is ふたつ?", "Two", ["One", "Three", "Ten"], "ふたつ is the general count for two items."],
      ["Complete: カレー、ひとつ ___。 (a request)", "おねがいします", ["すんでいます", "たべません", "すきですか"], "おねがいします turns the item into a polite order."],
      ["Translate: うどんを ください。", "Udon, please.", ["I do not eat udon.", "Where is the udon?", "Whose udon is this?"], "ください requests an item."],
      ["Where does the number go in an order?", "After the item: カレー、ひとつ", ["Before the item: ひとつ、カレー only", "After ください", "At the start of the sentence with は"], "Item, then the count, then the request."],
    ],
    challenge: [
      ["Which means restaurant?", "レストラン", ["メニュー", "かばん", "まち"], "レストラン is restaurant."],
      ["Read: カレー、ひとつ おねがいします。", "One curry, please.", ["Two curries, please.", "I like curry.", "I do not eat curry."], "ひとつ asks for one portion."],
      ["Complete: みず ___ ください。", "を", ["に", "が", "から"], "を marks what you ask for before ください."],
      ["You need a menu. Choose a request, not a statement.", "メニューを ください。", ["メニューです。", "メニューが すきです。", "メニューは たなかさんのです。"], "ください asks for the menu."],
      ["Order two udon politely.", "うどん、ふたつ おねがいします。", ["うどん、ひとつ おねがいします。", "うどん、ふたつ すんでいます。", "うどんは あまり たべません。"], "Use the food plus ふたつ and a polite request."],
    ],
  },
  {
    slug: "choosing", title: "What Would You Like?", titleJp: "なにに しますか",
    objectives: ["I can choose an order and ask whether an item is available.", "Say what you choose with にします", "Ask whether there is something with ありますか"],
    vocabulary: [
      ["にします", "ni shimasu", "choose / decide on"], ["ありますか", "arimasu ka", "is there? / do you have?"], ["あります", "arimasu", "there is / there are"],
      ["ありません", "arimasen", "there is not / there are not"], ["なに", "nani", "what"], ["ジュース", "juusu", "juice"], ["コーヒー", "koohii", "coffee"],
      ["では", "dewa", "well then"], ["ケーキ", "keeki", "cake"],
    ],
    concept: ["Choosing and checking", "にします means you decide on an option: カレーに します is I'll have curry. Ask なにに しますか when choosing together.\n\nTo check whether something is available, ask N は ありますか. Answer あります (yes) or ありません (no).", ["わたしは カレーに します。— I'll have curry.", "ジュースは ありますか。— Do you have juice?", "いいえ、ありません。— No, we don't."]],
    grammar: [
      {
        title: "Say what you choose", pattern: "N に します。 / なにに しますか。",
        explanation: "にします means you decide on an option. It is a choice, not the same as saying you like something.",
        examples: [
          ["わたしは カレーに します。", "Watashi wa karee ni shimasu.", "I will have curry."],
          ["なにに しますか。", "Nani ni shimasu ka.", "What will you have?"],
          ["では、おちゃに します。", "Dewa, ocha ni shimasu.", "Then I'll have tea."],
          ["ケーキに します。", "Keeki ni shimasu.", "I'll have the cake."],
        ],
        notes: ["では (well then) often comes before a decision."],
      },
      {
        title: "Check availability", pattern: "N は ありますか。",
        explanation: "Use は ありますか to ask whether an item is available. Answer あります for yes or ありません for no. You will use あります for things in a home next.",
        examples: [
          ["ジュースは ありますか。", "Juusu wa arimasu ka.", "Do you have juice?"],
          ["いいえ、ありません。", "Iie, arimasen.", "No, we do not."],
          ["はい、あります。", "Hai, arimasu.", "Yes, we do."],
          ["ケーキは ありますか。", "Keeki wa arimasu ka.", "Do you have cake?"],
        ],
        notes: ["あります is for things, not people."],
      },
    ],
    examples: [
      ["なにに しますか。", "What will you have?"],
      ["コーヒーは ありますか。", "Do you have coffee?"],
      ["では、ジュースに します。", "Then I'll have juice."],
      ["ケーキは ありません。", "There is no cake."],
    ],
    dialogue: [
      ["アン", "ジュースは ありますか。", "みせの ひと", "いいえ、ありません。"],
      ["アン", "では、おちゃに します。おちゃ、ひとつ おねがいします。", "みせの ひと", "はい。"],
      ["けん", "なにに しますか。", "マリア", "わたしは ケーキに します。"],
      ["マリア", "けんさんは？", "けん", "コーヒーに します。"],
    ],
    practice: [
      ["Choose the meaning of にします in an order.", "decide on", ["live in", "belong to", "come from"], "にします expresses a choice."],
      ["Complete: コーヒー ___ します。", "に", ["が", "を", "と"], "Use N にします for deciding on something."],
      ["Ask whether tea is available.", "おちゃは ありますか。", ["おちゃは だれですか。", "おちゃに すんでいますか。", "おちゃを たべますか。"], "ありますか asks about availability."],
      ["What does ありません mean here?", "There is none / we do not have it.", ["I will have it.", "It is mine.", "There are two."], "ません makes あります negative."],
      ["A friend asks なにに しますか。 Choose a direct answer.", "うどんに します。", ["うどんは どこですか。", "うどんは だれのですか。", "うどんが すきですか。"], "State your choice with にします."],
      ["What does では mean before にします?", "well then", ["but", "and", "because"], "では introduces a decision after what came before."],
    ],
    challenge: [
      ["Which means juice?", "ジュース", ["コーヒー", "おちゃ", "みず"], "ジュース is juice."],
      ["Read: わたしは おちゃに します。", "I will have tea.", ["I live in a tea shop.", "I do not like tea.", "Do you have tea?"], "にします is the speaker's choice."],
      ["Complete: カレーは ___。 (Do you have curry?)", "ありますか", ["あります", "ありません", "にします"], "A question needs か."],
      ["Reply no when asked ジュースは ありますか。", "いいえ、ありません。", ["はい、あります。", "はい、すきです。", "いいえ、にします。"], "ありません is the negative reply."],
      ["Read: ジュースは ありますか。— いいえ、ありません。— では、おちゃに します。 What is chosen?", "Tea", ["Juice", "Coffee", "Water"], "The last sentence names tea."],
    ],
  },
  {
    slug: "home", title: "My Home", titleJp: "わたしの いえ",
    objectives: ["I can name rooms and say what is in my home.", "Say what is in a place with に … が あります", "Count rooms and things up to four"],
    vocabulary: [
      ["へや", "heya", "room"], ["だいどころ", "daidokoro", "kitchen"], ["トイレ", "toire", "toilet / restroom"], ["ベッド", "beddo", "bed"],
      ["テーブル", "teeburu", "table"], ["つくえ", "tsukue", "desk"], ["いす", "isu", "chair"], ["みっつ", "mittsu", "three items"], ["よっつ", "yottsu", "four items"],
    ],
    concept: ["What is where", "Place に N が あります says that a thing is in a place. に marks the place and が introduces the thing. Use ありません if it is not there.\n\nCount with ひとつ, ふたつ, みっつ, よっつ before あります.", ["へやに ベッドが あります。— There is a bed in the room.", "つくえは ありません。— There is no desk.", "へやが みっつ あります。— There are three rooms."]],
    grammar: [
      {
        title: "Say what is there", pattern: "Place に N が あります。",
        explanation: "に marks a location and が introduces the thing there. Use あります for objects, not people. Use ありません if the object is absent.",
        examples: [
          ["へやに ベッドが あります。", "Heya ni beddo ga arimasu.", "There is a bed in the room."],
          ["だいどころに テーブルが あります。", "Daidokoro ni teeburu ga arimasu.", "There is a table in the kitchen."],
          ["へやに つくえと いすが あります。", "Heya ni tsukue to isu ga arimasu.", "There is a desk and a chair in the room."],
          ["だいどころに いすは ありません。", "Daidokoro ni isu wa arimasen.", "There are no chairs in the kitchen."],
        ],
        notes: ["In a negative, が often changes to は."],
      },
      {
        title: "Count rooms", pattern: "へやが Number あります。",
        explanation: "You know ひとつ and ふたつ. Add みっつ (three) and よっつ (four). Put the count before あります.",
        examples: [
          ["わたしの いえには へやが みっつ あります。", "Watashi no ie ni wa heya ga mittsu arimasu.", "My home has three rooms."],
          ["いすが よっつ あります。", "Isu ga yottsu arimasu.", "There are four chairs."],
          ["トイレが ふたつ あります。", "Toire ga futatsu arimasu.", "There are two toilets."],
          ["ベッドが ひとつ あります。", "Beddo ga hitotsu arimasu.", "There is one bed."],
        ],
        notes: ["には combines location に with topic は: as for in my home."],
      },
    ],
    examples: [
      ["わたしの へやに ベッドが あります。", "There is a bed in my room."],
      ["だいどころに テーブルが あります。", "There is a table in the kitchen."],
      ["いえには トイレが ふたつ あります。", "The house has two toilets."],
      ["つくえは ありません。", "There is no desk."],
    ],
    dialogue: [
      ["けん", "へやに ベッドは ありますか。", "アン", "はい、あります。"],
      ["けん", "つくえは ありますか。", "アン", "いいえ、ありません。テーブルが あります。"],
      ["マリア", "へやは いくつ ありますか。", "さくら", "みっつ あります。"],
      ["さくら", "だいどころに いすが ありますか。", "マリア", "はい、よっつ あります。"],
    ],
    practice: [
      ["Which means kitchen?", "だいどころ", ["トイレ", "ベッド", "つくえ"], "だいどころ is a kitchen."],
      ["Complete: へや ___ ベッドが あります。", "に", ["を", "から", "と"], "に marks the location."],
      ["Complete: だいどころに テーブル ___ あります。", "が", ["を", "から", "です"], "が introduces the thing that is there."],
      ["Read: へやが よっつ あります。 How many rooms?", "Four", ["Three", "Two", "One"], "よっつ is four."],
      ["Choose: There is no desk.", "つくえは ありません。", ["つくえが あります。", "つくえに します。", "つくえは すきです。"], "ありません means it is not there."],
      ["What does みっつ mean?", "three (things)", ["four (things)", "two (things)", "thirty"], "みっつ is the general count for three."],
    ],
    challenge: [
      ["Which means chair?", "いす", ["いえ", "かさ", "みせ"], "いす is chair; いえ is home."],
      ["Read: だいどころに テーブルが あります。 Where is the table?", "In the kitchen", ["In the restroom", "In Tokyo", "In the bag"], "The place before に is だいどころ."],
      ["Choose the correct sentence.", "へやに ベッドが あります。", ["へやを ベッドが あります。", "へやに ベッドを あります。", "へやが ベッドですか。"], "Use place に and thing が before あります."],
      ["Say your home has three rooms.", "わたしの いえには へやが みっつ あります。", ["わたしの いえには へやが よっつ あります。", "わたしの いえには へやが ありません。", "わたしの いえは 3さいです。"], "みっつ counts three; さい counts years."],
      ["Read: へやに ベッドが あります。つくえは ありません。 What is true?", "There is a bed but no desk.", ["There is a desk but no bed.", "Both are there.", "Neither is there."], "あります is there; ありません is not there."],
    ],
  },
  {
    slug: "locations", title: "Where Is It?", titleJp: "どこですか",
    objectives: ["I can ask where a thing is and understand simple location descriptions.", "Point to places with ここ, そこ and あそこ", "Say exactly where a thing is with の + position"],
    vocabulary: [
      ["ここ", "koko", "here"], ["そこ", "soko", "there (near the listener)"], ["あそこ", "asoko", "over there"], ["うえ", "ue", "above / on top"],
      ["した", "shita", "under / below"], ["なか", "naka", "inside"], ["まえ", "mae", "in front"], ["うしろ", "ushiro", "behind"],
    ],
    concept: ["Places and positions", "ここ, そこ and あそこ are places, the way これ, それ and あれ are things. Ask N は どこですか.\n\nFor an exact position, link an object and a position word with の: つくえの した is under the desk. Then add に あります.", ["トイレは どこですか。— Where is the toilet?", "あそこです。— Over there.", "かばんは つくえの したに あります。— The bag is under the desk."]],
    grammar: [
      {
        title: "Point to a place", pattern: "N は ここ / そこ / あそこ です。",
        explanation: "ここ, そこ and あそこ refer to places, unlike これ, それ and あれ, which stand for things. Ask N は どこですか to find something.",
        examples: [
          ["トイレは どこですか。", "Toire wa doko desu ka.", "Where is the restroom?"],
          ["あそこです。", "Asoko desu.", "Over there."],
          ["レストランは ここです。", "Resutoran wa koko desu.", "The restaurant is here."],
          ["かさは そこです。", "Kasa wa soko desu.", "The umbrella is there (by you)."],
        ],
        notes: [],
      },
      {
        title: "Say exactly where a thing is", pattern: "N は Object の Position に あります。",
        explanation: "の connects an object to a position: つくえの した is under the desk. に marks that place. Use あります for things; people use います, next lesson.",
        examples: [
          ["かばんは つくえの したに あります。", "Kaban wa tsukue no shita ni arimasu.", "The bag is under the desk."],
          ["ペンは かばんの なかに あります。", "Pen wa kaban no naka ni arimasu.", "The pen is inside the bag."],
          ["ベッドの うしろに いすが あります。", "Beddo no ushiro ni isu ga arimasu.", "There is a chair behind the bed."],
          ["ほんは テーブルの うえに あります。", "Hon wa teeburu no ue ni arimasu.", "The book is on the table."],
        ],
        notes: ["まえ is in front; うしろ is behind."],
      },
    ],
    examples: [
      ["ほんは どこですか。", "Where is the book?"],
      ["つくえの うえに あります。", "It's on the desk."],
      ["トイレは あそこです。", "The toilet is over there."],
      ["いすの まえに かばんが あります。", "There is a bag in front of the chair."],
    ],
    dialogue: [
      ["けん", "ほんは どこですか。", "アン", "つくえの うえに あります。"],
      ["けん", "かばんは？", "アン", "いすの まえに あります。"],
      ["マリア", "すみません、トイレは どこですか。", "みせの ひと", "あそこです。"],
      ["さくら", "わたしの かさは どこですか。", "けん", "そこです。ドアの うしろに あります。"],
    ],
    practice: [
      ["Which means over there (a place)?", "あそこ", ["あれ", "あの", "これ"], "あそこ is a distant place."],
      ["Translate: つくえの した", "under the desk", ["on the desk", "inside the desk", "behind the desk"], "した means under."],
      ["Complete: ペンは かばんの なか ___ あります。", "に", ["を", "と", "から"], "に marks where the pen is."],
      ["Ask where the restroom is.", "トイレは どこですか。", ["トイレは だれですか。", "トイレは なんさいですか。", "トイレに しますか。"], "どこ asks where."],
      ["Read: いすの まえに かばんが あります。 Where is the bag?", "In front of the chair", ["Behind the chair", "On the chair", "Inside the chair"], "まえ means in front."],
      ["What does うしろ mean?", "behind", ["in front", "on top", "inside"], "うしろ is behind."],
    ],
    challenge: [
      ["Which means inside?", "なか", ["うえ", "した", "うしろ"], "なか is inside."],
      ["Read: トイレは そこです。", "The restroom is there.", ["This is a restroom.", "Where is the restroom?", "There is no restroom."], "そこ is a place near the listener."],
      ["Choose: on top of the table.", "テーブルの うえ", ["テーブルと うえ", "テーブルの した", "うえを テーブル"], "の joins the table to its position."],
      ["Choose: The book is inside the bag.", "ほんは かばんの なかに あります。", ["ほんは かばんの なかを あります。", "ほんは かばんの なかに います。", "ほんは かばんの うえに あります。"], "A thing takes あります; なかに is inside."],
      ["Read: ペンは つくえの うえに あります。かばんは つくえの したに あります。 What is under the desk?", "The bag", ["The pen", "The chair", "The bed"], "ペン is on top; かばん is under."],
    ],
  },
  {
    slug: "people-locations", title: "Where Is Everyone?", titleJp: "どこに いますか",
    objectives: ["I can ask where someone is and understand a simple answer.", "Use います for people and animals", "Say someone is not there, and use みぎ / ひだり"],
    vocabulary: [
      ["います", "imasu", "is / are present (people and animals)"], ["いません", "imasen", "is / are not present (people and animals)"],
      ["きょうしつ", "kyoushitsu", "classroom"], ["しょくどう", "shokudou", "dining hall / cafeteria"], ["かいしゃ", "kaisha", "company / workplace"],
      ["みぎ", "migi", "right"], ["ひだり", "hidari", "left"], ["せんせい", "sensei", "teacher"], ["がくせい", "gakusei", "student"],
    ],
    forms: [["学生", "がくせい"], ["先生", "せんせい"]],
    concept: ["People use います", "Things are あります; people and animals are います. Ask N は どこに いますか for where someone is, not だれですか, which asks who.\n\nいません means someone is not there. みぎ (right) and ひだり (left) work like the other position words: つくえの みぎ.", ["せんせいは きょうしつに います。— The teacher is in the classroom.", "たなかさんは どこに いますか。— Where is Tanaka?", "トイレは しょくどうの ひだりです。— The toilet is to the left of the cafeteria."]],
    grammar: [
      {
        title: "Find a person", pattern: "Person は Place に います。 / どこに いますか。",
        explanation: "Use います for people and animals, and あります for objects. どこに いますか asks where someone is.",
        examples: [
          ["せんせいは きょうしつに います。", "Sensei wa kyoushitsu ni imasu.", "The teacher is in the classroom."],
          ["たなかさんは どこに いますか。", "Tanaka-san wa doko ni imasu ka.", "Where is Tanaka?"],
          ["しょくどうに がくせいが います。", "Shokudou ni gakusei ga imasu.", "There is a student in the cafeteria."],
          ["ちちは かいしゃに います。", "Chichi wa kaisha ni imasu.", "My father is at work."],
        ],
        notes: ["どこですか is also fine when it is clear who you mean."],
      },
      {
        title: "Absence, right and left", pattern: "Person は Place に いません。 / N の みぎ / ひだり",
        explanation: "いません means someone is not there. Use the same の + position pattern with みぎ (right) and ひだり (left).",
        examples: [
          ["せんせいは きょうしつに いません。", "Sensei wa kyoushitsu ni imasen.", "The teacher is not in the classroom."],
          ["たなかさんは つくえの みぎに います。", "Tanaka-san wa tsukue no migi ni imasu.", "Tanaka is to the right of the desk."],
          ["トイレは しょくどうの ひだりです。", "Toire wa shokudou no hidari desu.", "The restroom is to the left of the cafeteria."],
          ["がくせいは しょくどうに いません。", "Gakusei wa shokudou ni imasen.", "The students are not in the cafeteria."],
        ],
        notes: ["Right and left here are from your own point of view."],
      },
    ],
    examples: [
      ["せんせいは どこに いますか。", "Where is the teacher?"],
      ["がくせいは きょうしつに います。", "The students are in the classroom."],
      ["ははは かいしゃに いません。", "My mother is not at work."],
      ["きょうしつは しょくどうの みぎです。", "The classroom is to the right of the cafeteria."],
    ],
    dialogue: [
      ["けん", "せんせいは きょうしつに いますか。", "アン", "いいえ、いません。"],
      ["けん", "どこに いますか。", "アン", "しょくどうに います。"],
      ["マリア", "しょくどうは どこですか。", "さくら", "きょうしつの ひだりです。"],
      ["さくら", "たなかさんは？", "マリア", "かいしゃに います。"],
    ],
    kanji: [
      ["学", "study, learning", [["学生", "がくせい", "student"], ["大学", "だいがく", "university"]], "A child (子) under a roof, learning."],
      ["生", "life, birth", [["学生", "がくせい", "student"], ["先生", "せんせい", "teacher"]], "A plant pushing up out of the ground: life."],
      ["先", "ahead, previous", [["先生", "せんせい", "teacher"], ["先週", "せんしゅう", "last week"]], "A person walking ahead: the one who went before you."],
    ],
    reading: {
      genre: "At school",
      text: "いま、きょうしつに たなかせんせいが います。がくせいが います。\nマリアさんは きょうしつに いません。しょくどうに います。しょくどうは きょうしつの ひだりです。トイレは しょくどうの みぎです。\nマリアさんの かばんは きょうしつの いすの したに あります。",
      en: "Right now Ms Tanaka, the teacher, is in the classroom. There are students.\nMaria is not in the classroom. She is in the cafeteria. The cafeteria is to the left of the classroom. The toilet is to the right of the cafeteria.\nMaria's bag is under a chair in the classroom.",
      questions: [
        ["Where is Maria?", "In the cafeteria", ["In the classroom", "In the toilet", "At work"], "しょくどうに います。"],
        ["Where is the toilet?", "To the right of the cafeteria", ["To the left of the cafeteria", "In the classroom", "Behind the classroom"], "トイレは しょくどうの みぎです。"],
        { type: "true-false", statement: "Maria's bag is in the cafeteria.", answer: "false", explanation: "かばんは きょうしつの いすの したに あります。" },
        { type: "gap", sentence: "しょくどうは きょうしつの ___です。", answers: ["ひだり"], explanation: "しょくどうは きょうしつの ひだりです。" },
        { type: "evidence", prompt: "Which sentence tells you where Maria's bag is?", find: "いすの したに あります", explanation: "マリアさんの かばんは きょうしつの いすの したに あります。" },
      ],
    },
    practice: [
      ["Which means classroom?", "きょうしつ", ["しょくどう", "だいどころ", "トイレ"], "きょうしつ is a classroom."],
      ["Complete: ともだちは かいしゃに ___。", "います", ["あります", "のみます", "ください"], "A friend is a person, so use います."],
      ["Ask where Tanaka is.", "たなかさんは どこに いますか。", ["たなかさんは だれのですか。", "たなかさんは なんさいですか。", "たなかさんは なんですか。"], "どこに いますか asks where a person is."],
      ["Read: せんせいは きょうしつに いません。", "The teacher is not in the classroom.", ["The teacher is in the classroom.", "There is no desk in the classroom.", "The teacher dislikes the classroom."], "いません is the negative of います."],
      ["Which is to the left of the desk?", "つくえの ひだり", ["つくえの みぎ", "つくえの うえ", "つくえの した"], "ひだり is left, みぎ is right."],
      ["What does がくせい mean?", "student", ["teacher", "company", "classroom"], "がくせい is a student."],
    ],
    challenge: [
      ["Which means cafeteria?", "しょくどう", ["かいしゃ", "いえ", "きょうしつ"], "しょくどう is a dining hall or cafeteria."],
      ["Choose the verb for a teacher being somewhere.", "います", ["あります", "のみます", "たべます"], "Use います for people."],
      ["Complete: きょうしつに がくせい ___ います。", "が", ["を", "から", "です"], "が introduces who is there; に marks the place."],
      ["Read: たなかさんは つくえの みぎに います。 Where is Tanaka?", "To the right of the desk", ["To the left of the desk", "Under the desk", "Behind the desk"], "みぎ means right."],
      ["Read: せんせいは きょうしつに いません。しょくどうに います。つくえは きょうしつに あります。 Which is correct?", "The teacher is in the cafeteria; the desk is in the classroom.", ["The teacher and desk are both in the classroom.", "The teacher is not in the cafeteria.", "The desk is in the cafeteria."], "います for the teacher, あります for the desk."],
    ],
  },
  {
    slug: "review", title: "Unit 3 Review", titleJp: "ユニット3の ふくしゅう", review: true,
    objectives: ["I can order a meal, describe my home, and locate people and things.", "Choose, check and ask for things", "Locate people with います and things with あります"],
    vocabulary: [
      ["おねがいします", "onegaishimasu", "please (a polite request)"], ["ください", "kudasai", "please give me"], ["にします", "ni shimasu", "decide on"],
      ["あります", "arimasu", "there is / are (things)"], ["います", "imasu", "is / are present (people and animals)"], ["ありません", "arimasen", "there is not / there are not"],
    ],
    concept: ["Putting Unit 3 together", "In a restaurant: choose (N に します), check (N は ありますか), then ask (N を ください / おねがいします). These are three different jobs.\n\nFor where things are: the place comes before に. Things are あります, people are います, and の + position makes it exact. ありません and いません say something or someone is not there.", ["カレーに します。カレー、ひとつ おねがいします。", "ともだちは しょくどうに います。", "かばんは いすの したに あります。"]],
    examples: [
      ["カレーに します。カレー、ひとつ おねがいします。", "I'll have curry. One curry, please."],
      ["ともだちは しょくどうに います。", "My friend is in the cafeteria."],
      ["かばんは いすの したに あります。", "The bag is under the chair."],
      ["ジュースは ありません。", "There is no juice."],
    ],
    dialogue: [
      ["けん", "たなかさんは どこですか。", "アン", "しょくどうに います。"],
      ["けん", "しょくどうは どこですか。", "アン", "あそこです。"],
      ["マリア", "なにに しますか。", "さくら", "うどんに します。"],
      ["さくら", "すみません、うどん、ふたつ ください。", "みせの ひと", "はい。"],
    ],
    reading: {
      genre: "My day",
      text: "わたしの いえには へやが みっつ あります。だいどころに テーブルが あります。ベッドは わたしの へやに あります。つくえは ありません。\nいま、わたしと ともだちは レストランに います。メニューに カレーと うどんが あります。ジュースは ありません。わたしは カレーに します。ともだちは うどんに します。\nすみません。カレー、ひとつと うどん、ひとつ おねがいします。",
      en: "My home has three rooms. There is a table in the kitchen. The bed is in my room. There is no desk.\nRight now my friend and I are at a restaurant. There is curry and udon on the menu. There is no juice. I'll have curry. My friend will have udon.\nExcuse me. One curry and one udon, please.",
      questions: [
        ["How many rooms does the writer's home have?", "Three", ["Two", "Four", "One"], "へやが みっつ あります。"],
        ["What does the writer choose?", "Curry", ["Udon", "Juice", "Cake"], "わたしは カレーに します。"],
        { type: "true-false", statement: "The restaurant has juice.", answer: "false", explanation: "ジュースは ありません。" },
        { type: "gap", sentence: "ともだちは ___に します。", answers: ["うどん"], explanation: "ともだちは うどんに します。" },
        { type: "order", prompt: "Put what happens at the restaurant in order.", steps: ["They see curry and udon on the menu", "They each choose a dish", "They order one curry and one udon"], explanation: "メニュー → にします → おねがいします." },
      ],
    },
    practice: [
      ["Order two curries.", "カレー、ふたつ ください。", ["カレー、ひとつ ください。", "カレーが すきです。", "カレーは ありません。"], "ふたつ counts two; ください asks for them."],
      ["Ask whether coffee is available.", "コーヒーは ありますか。", ["コーヒーは いますか。", "コーヒーに すんでいますか。", "コーヒーは だれですか。"], "A thing takes ありますか, not いますか."],
      ["Read: へやが よっつ あります。", "There are four rooms.", ["There are three rooms.", "There are four students.", "There are no rooms."], "よっつ counts four."],
      ["Complete: せんせいは しょくどうに ___。", "います", ["あります", "ください", "にします"], "The teacher is a person: います."],
      ["Choose: under the table.", "テーブルの した", ["テーブルの うえ", "テーブルの なか", "テーブルの うしろ"], "した is under."],
      ["Which question asks where a person is?", "どこに いますか。", ["なにに しますか。", "なんさいですか。", "だれのですか。"], "どこに いますか is about a person's place."],
    ],
    challenge: [
      ["Which means I'll have tea, when choosing drinks?", "おちゃに します。", ["おちゃは ありますか。", "おちゃが すきです。", "おちゃを のみません。"], "にします makes a choice."],
      ["Choose a polite request for a menu.", "メニューを ください。", ["メニューを たべます。", "メニューが います。", "メニューに すんでいます。"], "ください asks for a thing."],
      ["Read: ともだちは きょうしつに いません。 What do you know?", "The friend is not in the classroom.", ["The friend is at home.", "The friend is in the classroom.", "The classroom has no chairs."], "It only says where the friend is not."],
      ["Choose: The pen is on the desk.", "ペンは つくえの うえに あります。", ["ペンは つくえの うえに います。", "ペンは つくえの したに あります。", "ペンを つくえが あります。"], "A thing takes あります; うえに is on top."],
      ["Read: しょくどうに ともだちが います。ともだちは カレーに します。かばんは いすの したに あります。 Which summary matches?", "A friend in the cafeteria chooses curry; the bag is under the chair.", ["A teacher chooses udon in the classroom.", "A friend chooses tea; the bag is on the chair.", "Nobody is in the cafeteria."], "Put the three facts together."],
    ],
  },
];

// Unit 3's original assessment, with explanations added; question ids are unchanged.
const assessment = [
  ["menu", "You need to see the restaurant's menu. What should you say?", "メニューを ください。", ["メニューを たべます。", "メニューに すんでいます。", "メニューは いません。"], "ください asks for a thing."],
  ["quantity", "What is requested by うどん、ふたつ おねがいします。?", "Two portions of udon", ["One portion of udon", "Two cups of tea", "Four portions of udon"], "ふたつ is two."],
  ["choice", "Choose: I will have coffee.", "コーヒーに します。", ["コーヒーは ありますか。", "コーヒーが すきです。", "コーヒーを のみません。"], "にします makes a choice."],
  ["availability", "How do you ask whether the restaurant has juice?", "ジュースは ありますか。", ["ジュースは いますか。", "ジュースは だれですか。", "ジュースに すんでいますか。"], "Things take ありますか."],
  ["negative-availability", "Read: カレーは ありますか。— いいえ、ありません。 What does this tell you?", "Curry is not available.", ["The speaker chooses curry.", "Curry is available.", "There are two curries."], "ありません: there is none."],
  ["kitchen", "Which word names the kitchen?", "だいどころ", ["きょうしつ", "トイレ", "しょくどう"], "だいどころ is a kitchen."],
  ["rooms", "Read: わたしの いえには へやが よっつ あります。 How many rooms are there?", "Four", ["Three", "Two", "One"], "よっつ is four."],
  ["existence-particle", "Complete: へやに いす ___ あります。", "が", ["を", "から", "です"], "が introduces the thing that is there."],
  ["distant-place", "A restroom is far from both speakers. Complete: トイレは ___ です。", "あそこ", ["そこ", "ここ", "これ"], "あそこ is a place far from both."],
  ["position", "What does ベッドの うしろ mean?", "behind the bed", ["under the bed", "on the bed", "inside the bed"], "うしろ is behind."],
  ["object-location", "Choose: The book is inside the bag.", "ほんは かばんの なかに あります。", ["ほんは かばんの なかに います。", "ほんは かばんの うえに あります。", "ほんは かばんを なかに あります。"], "A thing takes あります; なかに is inside."],
  ["person-location", "Complete: がくせいは きょうしつに ___。", "います", ["あります", "ください", "のみます"], "People take います."],
  ["absence", "Read: ともだちは かいしゃに いません。 Which is definitely true?", "The friend is not at the workplace.", ["The friend is at home.", "The friend is in the cafeteria.", "The friend is at the workplace."], "It only says where the friend is not."],
  ["left", "Where is the restroom in トイレは しょくどうの ひだりです。?", "To the left of the cafeteria", ["To the right of the cafeteria", "Inside the cafeteria", "Behind the cafeteria"], "ひだり is left."],
  ["integrated", "Read: たなかさんは しょくどうに います。おちゃに します。かばんは いすの したに あります。 Which summary matches?", "Tanaka is in the cafeteria, chooses tea, and the bag is under the chair.", ["Tanaka is in the classroom and chooses coffee.", "Tanaka is not in the cafeteria.", "The bag is on the chair and Tanaka chooses curry."], "Put the three facts together."],
];

writeUnit("N5", 3, lessons, assessment);
