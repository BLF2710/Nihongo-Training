import type { IslandId, Point } from "../../lib/islandMap";

// Japanese folk tales and the creatures of old stories, each drawn on the island it suits on the island map: Kaguya-hime
// in the bamboo of Practice, the moon rabbit by the moon-viewing deck, the tea-kettle tanuki at the tea house, and so on.
// Tapping one opens a card: its story in plain English (B1) and a few Japanese words from it with their kana.
// Retold from well-known public-domain folk tales.

export type JapaneseLegendId =
  | "momotaro" | "urashima" | "kaguya" | "moon-rabbit" | "kitsune"
  | "kappa" | "bunbuku" | "tanabata" | "tengu";

/** What the card calls it: a folk tale, a creature of old stories, or a festival people still keep. */
export type JapaneseLegendKind = "tale" | "creature" | "festival";

/** What it stands on: its island's grass, or the water just off its shore. */
export type JapaneseLegendGround = "land" | "water";

export type JapaneseLegend = {
  id: JapaneseLegendId;
  name: string;
  /** Its Japanese name, and that name in kana. */
  jaName: string;
  kana: string;
  kind: JapaneseLegendKind;
  island: IslandId;
  ground: JapaneseLegendGround;
  /** The foot of its drawing, in its island's drawing units (components/islandMap/IslandArt: the land spans about
   *  x ±120 around y 0), and how wide and tall the drawing is before LEGEND_DRAWING_SCALE. */
  at: Point;
  width: number;
  height: number;
  story: readonly string[];
  words: readonly { ja: string; kana: string; en: string }[];
};

/** Legends are drawn this much larger than the island art around them, so they can be seen and tapped. */
export const LEGEND_DRAWING_SCALE = 1.5;

/** The card's own words. */
export const JAPANESE_LEGEND_LABELS = {
  kind: { tale: "Folk tale", creature: "Creature of legend", festival: "Festival" },
  words: "Japanese words from the story",
  close: (name: string) => `Close ${name}`,
  list: "Legends of Japan",
} as const;

export const JAPANESE_LEGENDS: readonly JapaneseLegend[] = [
  {
    id: "momotaro", name: "Momotarō, the Peach Boy", jaName: "桃太郎", kana: "ももたろう", kind: "tale",
    island: "kana", ground: "water", at: { x: -128, y: 30 }, width: 30, height: 26,
    story: [
      "Long ago, an old man and an old woman lived by a river. They had always wanted a child, but they had none. One day, while the old woman was washing clothes in the river, an enormous peach came floating down towards her. She carried it home, and when the old man cut it open, a baby boy jumped out. They named him Momotarō, \"Peach Boy\".",
      "Momotarō grew up strong and kind. At that time, a band of oni, fierce ogres with horns, came from their island to steal from the villages. When he was fifteen, Momotarō said that he would go to Onigashima, the ogres' island, and stop them. The old woman made him kibi-dango, small millet dumplings, for the journey.",
      "On the way he met a dog, a monkey and a pheasant. Each of them asked for a dumpling, and each promised to help him in return. Together they sailed to the island. The pheasant flew over the walls, the monkey climbed them and opened the gate, and the dog bit the ogres' legs while Momotarō fought their chief.",
      "At last the ogres begged for mercy and gave back everything they had stolen. Momotarō and his friends came home with the treasure, and the old couple lived happily for the rest of their lives.",
    ],
    words: [
      { ja: "桃", kana: "もも", en: "peach" },
      { ja: "鬼", kana: "おに", en: "ogre (oni)" },
      { ja: "犬", kana: "いぬ", en: "dog" },
      { ja: "猿", kana: "さる", en: "monkey" },
    ],
  },
  {
    id: "urashima", name: "Urashima Tarō", jaName: "浦島太郎", kana: "うらしまたろう", kind: "tale",
    island: "harbour", ground: "water", at: { x: -132, y: -30 }, width: 32, height: 22,
    story: [
      "Urashima Tarō was a young fisherman. One day, on the beach, he saw some children hitting a small turtle with sticks. He felt sorry for it, so he paid the children to stop and carried the turtle gently back into the sea.",
      "A few days later, while he was fishing, a large turtle swam up to his boat. \"You saved my little one,\" it said. \"Our princess would like to thank you.\" It took him on its back down to Ryūgū-jō, the Dragon Palace at the bottom of the sea, where the beautiful Princess Otohime welcomed him with music, dancing and wonderful food.",
      "The days passed like a dream. But after three days Urashima began to miss his mother and asked to go home. Otohime gave him a small lacquered box called a tamatebako. \"Take it with you,\" she said, \"but never, ever open it.\"",
      "When he reached his village, nothing was the same. The houses were different and nobody knew him. An old man told him that a fisherman called Urashima had disappeared at sea three hundred years before. Lost and lonely, Urashima opened the box. A cloud of white smoke came out, and in a moment he became a very old man with a long white beard.",
    ],
    words: [
      { ja: "亀", kana: "かめ", en: "turtle" },
      { ja: "海", kana: "うみ", en: "sea" },
      { ja: "箱", kana: "はこ", en: "box" },
      { ja: "竜宮城", kana: "りゅうぐうじょう", en: "the Dragon Palace" },
    ],
  },
  {
    id: "kaguya", name: "Kaguya-hime, the Moon Princess", jaName: "かぐや姫", kana: "かぐやひめ", kind: "tale",
    island: "practice", ground: "land", at: { x: -88, y: 22 }, width: 22, height: 34,
    story: [
      "Once there was an old bamboo cutter called Taketori no Okina. One evening, deep in the bamboo forest, he saw a single stalk shining with a soft light. When he cut it open, he found inside a tiny girl, no bigger than his thumb. He and his wife took her home and raised her as their own daughter.",
      "In just three months she grew into a beautiful young woman, and they named her Kaguya-hime, \"the shining princess\". From then on, whenever the old man cut bamboo, he found gold inside the stalks, and the family became rich.",
      "News of her beauty spread, and five great lords came to ask her to marry them. She gave each one an impossible task: to bring the Buddha's stone bowl, a branch with jewels for fruit, a robe that fire cannot burn, a jewel from a dragon's neck, and a shell laid by a swallow. All five failed. Even the Emperor fell in love with her, but she said no to him, too.",
      "At last, crying, she told her parents the truth: she came from the Moon, and soon her people would take her home. On the night of the full moon, the Emperor sent two thousand soldiers to guard the house, but a bright light made them all fall still. Moon people came down on a cloud, put a feather robe around her, and she forgot her earthly sorrow and rose back into the sky.",
    ],
    words: [
      { ja: "竹", kana: "たけ", en: "bamboo" },
      { ja: "月", kana: "つき", en: "moon" },
      { ja: "姫", kana: "ひめ", en: "princess" },
      { ja: "光る", kana: "ひかる", en: "to shine" },
    ],
  },
  {
    id: "moon-rabbit", name: "The rabbit in the moon", jaName: "月の兎", kana: "つきのうさぎ", kind: "tale",
    island: "belltower", ground: "land", at: { x: -64, y: 32 }, width: 24, height: 22,
    story: [
      "When people in Japan look at the full moon, they do not see a face. They see a rabbit, pounding rice cakes with a big wooden hammer. This is the story of how it got there.",
      "Long ago, a rabbit, a monkey and a fox lived together as friends. One day an old man came by, tired and hungry, and asked them for food. The monkey climbed the trees and brought him fruit. The fox went to the river and brought him a fish. But the rabbit searched everywhere and found nothing at all.",
      "Sadly, the rabbit asked the others to build a fire. Then it said to the old man, \"I have nothing to give you, so please eat me,\" and it jumped into the flames. At once the old man showed his true form: he was a god from the heavens. Touched by the rabbit's kindness, he took it up to the moon, so that everyone could remember it.",
      "That is why, every autumn at tsukimi, the moon-viewing festival, families put out round white dango and pampas grass, and look up at the rabbit making mochi in the moon.",
    ],
    words: [
      { ja: "兎", kana: "うさぎ", en: "rabbit" },
      { ja: "餅", kana: "もち", en: "rice cake" },
      { ja: "月見", kana: "つきみ", en: "moon viewing" },
      { ja: "秋", kana: "あき", en: "autumn" },
    ],
  },
  {
    id: "kitsune", name: "The foxes of Inari", jaName: "お稲荷さんの狐", kana: "おいなりさんのきつね", kind: "creature",
    island: "home", ground: "land", at: { x: -36, y: 30 }, width: 20, height: 26,
    story: [
      "All over Japan there are small shrines with red gates, guarded by a pair of stone foxes. They belong to Inari, the god of rice, good harvests and business. The foxes are Inari's messengers, and they often hold something in their mouths: a key to the rice store, a jewel, or a scroll.",
      "In old stories, kitsune are much more than ordinary foxes. They are clever, they live for a very long time, and they can grow extra tails as they get older and wiser. A fox with nine tails is the most powerful of all. Many can change their shape, and some appear as beautiful women to play tricks on people.",
      "Not every kitsune is a trickster, though. Some are loyal friends who protect a family for generations. In one famous tale, a fox in the shape of a woman marries a man and raises a son with him, but leaves when her secret is discovered, telling him in a poem where to find her.",
      "People still leave gifts for Inari's foxes, especially fried tofu, which foxes are said to love. That is why sushi wrapped in sweet fried tofu is called inari-zushi.",
    ],
    words: [
      { ja: "狐", kana: "きつね", en: "fox" },
      { ja: "神社", kana: "じんじゃ", en: "shrine" },
      { ja: "尻尾", kana: "しっぽ", en: "tail" },
      { ja: "お米", kana: "おこめ", en: "rice" },
    ],
  },
  {
    id: "kappa", name: "The kappa", jaName: "河童", kana: "かっぱ", kind: "creature",
    island: "lessons", ground: "land", at: { x: 74, y: 16 }, width: 34, height: 26,
    story: [
      "If you walk by a river or a pond in the Japanese countryside, you may see a sign with a little green creature on it, warning children not to swim there. This is the kappa, a water imp about the size of a child, with a beak like a bird, a shell like a turtle and webbed hands and feet.",
      "The strangest thing about a kappa is the top of its head. It has a small dip there, like a dish, full of water, and that water gives it its strength. In the stories, kappa are naughty and sometimes dangerous: they pull horses and swimmers into the water, and they love to wrestle.",
      "But they are also very polite. So if you meet a kappa, the old advice is to bow deeply. The kappa will bow back, the water will spill out of its dish, and it will be too weak to hurt you. A kappa who is treated kindly may even repay you, by helping with the rice fields or teaching people how to set broken bones.",
      "Kappa love two things above all: cucumbers and sumo. That is why a sushi roll filled with cucumber is called kappa-maki.",
    ],
    words: [
      { ja: "川", kana: "かわ", en: "river" },
      { ja: "胡瓜", kana: "きゅうり", en: "cucumber" },
      { ja: "お辞儀", kana: "おじぎ", en: "a bow" },
      { ja: "皿", kana: "さら", en: "dish, plate" },
    ],
  },
  {
    id: "bunbuku", name: "Bunbuku Chagama, the tea-kettle tanuki", jaName: "分福茶釜", kana: "ぶんぶくちゃがま", kind: "tale",
    island: "teahouse", ground: "land", at: { x: 46, y: 34 }, width: 24, height: 24,
    story: [
      "The tanuki, or raccoon dog, is a round, cheerful animal in Japanese stories, and it can change its shape. Outside many restaurants you will see a happy tanuki statue with a big belly and a straw hat, inviting customers in. This is one of the best-loved tanuki tales.",
      "A poor man once saved a tanuki from a trap. To thank him, the tanuki turned itself into an iron tea kettle and told the man to sell it to the temple. The monk was delighted with his fine new kettle, but when he put it on the fire, it jumped off, shouting, \"Hot! Hot!\", and ran around the room on four furry legs, with a tail and a tanuki's head.",
      "The frightened monk sold the strange kettle back to the poor man. Then the tanuki had another idea. \"Let's open a show,\" it said. The man put up a sign, and crowds came from far away to watch the tea kettle walk on a tightrope and dance. Soon the man was rich.",
      "But he was a good man, and he knew the tanuki was tired. So he took it back to the temple with half of the money, and the tanuki rested there in peace. To this day, Morin-ji temple in Gunma says it keeps the famous kettle.",
    ],
    words: [
      { ja: "狸", kana: "たぬき", en: "tanuki, raccoon dog" },
      { ja: "茶釜", kana: "ちゃがま", en: "tea kettle" },
      { ja: "お寺", kana: "おてら", en: "temple" },
      { ja: "熱い", kana: "あつい", en: "hot" },
    ],
  },
  {
    id: "tanabata", name: "Tanabata, the star festival", jaName: "七夕", kana: "たなばた", kind: "festival",
    island: "games", ground: "land", at: { x: 88, y: -10 }, width: 30, height: 58,
    story: [
      "High in the sky lived Orihime, the daughter of the King of Heaven. She wove beautiful cloth on the bank of the Heavenly River, the river of stars that we call the Milky Way. But she worked so hard that she was sad and lonely, so her father introduced her to Hikoboshi, a young cowherd who lived on the other side of the river.",
      "They fell in love at first sight and married. But after that, they were so happy together that they forgot their work. The cloth was never finished and the cows wandered all over heaven. The King grew angry and separated them, one on each side of the river.",
      "Orihime cried so much that her father allowed them to meet once a year, on the seventh night of the seventh month. On that night, a flock of magpies spreads its wings to make a bridge across the river. But if it rains, the river rises, and the lovers must wait another year.",
      "In the night sky, Orihime and Hikoboshi are the bright stars Vega and Altair. On 7 July, people in Japan write their wishes on narrow strips of coloured paper called tanzaku and tie them to bamboo branches, hoping that the stars will make them come true.",
    ],
    words: [
      { ja: "星", kana: "ほし", en: "star" },
      { ja: "天の川", kana: "あまのがわ", en: "the Milky Way" },
      { ja: "願い", kana: "ねがい", en: "a wish" },
      { ja: "短冊", kana: "たんざく", en: "paper strip for a wish" },
    ],
  },
  {
    id: "tengu", name: "The tengu of Mount Kurama", jaName: "鞍馬天狗", kana: "くらまてんぐ", kind: "creature",
    island: "fuji", ground: "land", at: { x: 114, y: -4 }, width: 26, height: 34,
    story: [
      "Tengu are the spirits of Japan's mountains and forests. In the oldest stories they looked like birds of prey, but later they were drawn as proud, red-faced men with very long noses, feathered wings, and the clothes of a mountain monk. They carry fans made of feathers that can raise a storm.",
      "Tengu were not kind to proud or lazy people, and they loved to play tricks on monks who boasted. But they were also the greatest teachers of the sword, and the most famous of them all was Sōjōbō, the king of the tengu, who lived on Mount Kurama, north of Kyoto.",
      "Long ago, a boy called Ushiwakamaru was sent to a temple on Mount Kurama to become a monk. His family had lost a war, and he wanted to grow up strong. Every night he crept out into the dark forest, and there Sōjōbō and his tengu taught him to fight, to move like the wind and to jump higher than a man.",
      "The boy grew up to be Minamoto no Yoshitsune, one of the greatest warriors in Japanese history. In a famous story, on a bridge in Kyoto, he beat the giant warrior monk Benkei by leaping lightly from rail to rail, and Benkei became his loyal friend for the rest of his life.",
    ],
    words: [
      { ja: "山", kana: "やま", en: "mountain" },
      { ja: "鼻", kana: "はな", en: "nose" },
      { ja: "刀", kana: "かたな", en: "sword" },
      { ja: "森", kana: "もり", en: "forest" },
    ],
  },
];
