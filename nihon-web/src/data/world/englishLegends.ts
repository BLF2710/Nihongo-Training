import type { Point } from "../../lib/islandMap";

// The legends, real landmarks and old customs of England, each drawn somewhere on the English map (in map units, like
// data/world/englishMap.ts). Tapping one opens a short card: its story in simple English (A2–B1), the same story in
// Vietnamese, and a few words from it. Retold from well-known public-domain folklore and general facts; the Vietnamese
// is a draft for a native speaker to check.

export type EnglishLegendId =
  | "lady-of-the-lake" | "sword-in-the-stone" | "avalon" | "sherwood" | "stonehenge"
  | "white-horse" | "white-cliffs" | "glastonbury-tor" | "st-george" | "maypole";

/** What the card calls it: a story, a real place, or something people still do. */
export type EnglishLegendKind = "legend" | "landmark" | "custom";

/** What it stands on: the island, one of the islets offshore, or the coast itself. */
export type EnglishLegendGround = "land" | "islet" | "coast";

export type EnglishLegend = {
  id: EnglishLegendId;
  name: string;
  viName: string;
  kind: EnglishLegendKind;
  ground: EnglishLegendGround;
  /** The foot of its drawing on the map, and how wide and tall the drawing is, in map units. */
  at: Point;
  width: number;
  height: number;
  story: { en: readonly string[]; vi: readonly string[] };
  words: readonly { en: string; vi: string }[];
};

/** The card's own words. */
export const LEGEND_LABELS = {
  kind: { legend: "Legend", landmark: "Real place", custom: "Old custom" },
  storyIn: { en: "English", vi: "Tiếng Việt" },
  storyLanguage: "Read the story in",
  words: "Words from the story",
  close: (name: string) => `Close ${name}`,
  list: "Legends and landmarks",
} as const;

export const ENGLISH_LEGENDS: readonly EnglishLegend[] = [
  {
    id: "lady-of-the-lake", name: "The Lady of the Lake", viName: "Nàng tiên Hồ", kind: "legend", ground: "land",
    at: { x: 642, y: 266 }, width: 26, height: 36,
    story: {
      en: [
        "Long ago, King Arthur broke his sword in a fight. His friend Merlin, a wise old wizard, took him to a quiet lake.",
        "An arm rose out of the water. It held a beautiful sword called Excalibur. The Lady of the Lake gave it to Arthur, and he ruled well for many years.",
        "When Arthur was dying, he asked a knight to throw Excalibur back into the lake. The same hand caught it and took it under the water.",
      ],
      vi: [
        "Ngày xưa, vua Arthur làm gãy thanh kiếm của mình trong một trận đấu. Bạn ông là Merlin, một phù thủy già thông thái, đưa ông đến một hồ nước yên tĩnh.",
        "Một cánh tay nhô lên khỏi mặt nước, cầm một thanh kiếm tuyệt đẹp tên là Excalibur. Nàng tiên Hồ trao nó cho Arthur, và ông trị vì tốt đẹp suốt nhiều năm.",
        "Khi Arthur sắp mất, ông nhờ một hiệp sĩ ném Excalibur trở lại hồ. Chính bàn tay ấy bắt lấy thanh kiếm và mang nó xuống dưới nước.",
      ],
    },
    words: [{ en: "wizard", vi: "phù thủy, pháp sư" }, { en: "to rule", vi: "cai trị, trị vì" }, { en: "knight", vi: "hiệp sĩ" }],
  },
  {
    id: "sword-in-the-stone", name: "The sword in the stone", viName: "Thanh gươm trong đá", kind: "legend", ground: "land",
    at: { x: 600, y: 340 }, width: 36, height: 45,
    story: {
      en: [
        "When the old king died, England had no king. A sword appeared, stuck deep in a stone. The words on it said: whoever pulls this sword out is the true king.",
        "Strong knights tried and failed. Then a boy called Arthur needed a sword for his brother. He pulled it out easily, without knowing what it meant.",
        "Everyone was surprised, but the sword had chosen him. Arthur became king.",
      ],
      vi: [
        "Khi vị vua già qua đời, nước Anh không còn vua. Một thanh gươm xuất hiện, cắm sâu trong một tảng đá. Dòng chữ trên đó viết: ai rút được thanh gươm này ra chính là vị vua thật sự.",
        "Những hiệp sĩ khỏe mạnh đều thử và thất bại. Rồi một cậu bé tên Arthur cần một thanh gươm cho anh trai mình. Cậu rút nó ra thật dễ dàng mà không biết điều đó có nghĩa là gì.",
        "Mọi người đều ngạc nhiên, nhưng thanh gươm đã chọn cậu. Arthur trở thành vua.",
      ],
    },
    words: [{ en: "to appear", vi: "xuất hiện" }, { en: "stuck", vi: "bị mắc kẹt, cắm chặt" }, { en: "true", vi: "thật sự, chân chính" }],
  },
  {
    id: "avalon", name: "Avalon", viName: "Đảo Avalon", kind: "legend", ground: "islet",
    at: { x: 190, y: 168 }, width: 84, height: 50,
    story: {
      en: [
        "Avalon is a magic island, often hidden in mist. Apple trees grow there all year, and nobody gets old or ill.",
        "After his last battle, King Arthur was badly hurt. Three queens took him across the water to Avalon in a small boat.",
        "Some people say he did not die. They say he is sleeping there, and he will come back when England needs him most.",
      ],
      vi: [
        "Avalon là một hòn đảo thần kỳ, thường ẩn mình trong sương mù. Những cây táo mọc ở đó quanh năm, và không ai già đi hay đau ốm.",
        "Sau trận chiến cuối cùng, vua Arthur bị thương nặng. Ba nữ hoàng đưa ông vượt biển đến Avalon trên một chiếc thuyền nhỏ.",
        "Có người nói ông không chết. Họ nói ông đang ngủ ở đó, và sẽ trở lại khi nước Anh cần ông nhất.",
      ],
    },
    words: [{ en: "mist", vi: "sương mù" }, { en: "battle", vi: "trận chiến" }, { en: "badly hurt", vi: "bị thương nặng" }],
  },
  {
    id: "sherwood", name: "Sherwood Forest", viName: "Rừng Sherwood", kind: "legend", ground: "land",
    at: { x: 800, y: 606 }, width: 70, height: 62,
    story: {
      en: [
        "Robin Hood lived in Sherwood Forest with his friends, the Merry Men. He was the best archer in England.",
        "The rich Sheriff of Nottingham made poor people pay too much money. So Robin took money from the rich and gave it to the poor.",
        "The real Sherwood Forest is in Nottinghamshire. Its biggest tree, the Major Oak, is between 800 and 1,000 years old. People say Robin hid inside it.",
      ],
      vi: [
        "Robin Hood sống trong rừng Sherwood cùng những người bạn của mình, nhóm Merry Men. Anh là cung thủ giỏi nhất nước Anh.",
        "Viên quận trưởng Nottingham giàu có bắt người nghèo nộp quá nhiều tiền. Vì vậy Robin lấy tiền của người giàu và chia cho người nghèo.",
        "Rừng Sherwood có thật ở hạt Nottinghamshire. Cây lớn nhất ở đó, cây sồi Major Oak, đã khoảng 800 đến 1.000 năm tuổi. Người ta kể rằng Robin từng trốn bên trong nó.",
      ],
    },
    words: [{ en: "archer", vi: "cung thủ" }, { en: "the rich / the poor", vi: "người giàu / người nghèo" }, { en: "oak", vi: "cây sồi" }],
  },
  {
    id: "stonehenge", name: "Stonehenge", viName: "Bãi đá Stonehenge", kind: "landmark", ground: "land",
    at: { x: 266, y: 538 }, width: 64, height: 30,
    story: {
      en: [
        "Stonehenge is a circle of huge standing stones in Wiltshire. People started building it about 5,000 years ago.",
        "Some stones came from Wales, more than 200 kilometres away. Nobody knows exactly how people moved them without wheels or machines.",
        "On the longest day of summer, the sun rises in line with the stones. Thousands of people still come to watch it.",
      ],
      vi: [
        "Stonehenge là một vòng tròn gồm những tảng đá khổng lồ dựng đứng ở hạt Wiltshire. Con người bắt đầu xây nó khoảng 5.000 năm trước.",
        "Một số tảng đá được mang đến từ xứ Wales, cách đó hơn 200 ki-lô-mét. Không ai biết chính xác người xưa đã di chuyển chúng thế nào khi không có bánh xe hay máy móc.",
        "Vào ngày dài nhất của mùa hè, mặt trời mọc thẳng hàng với những tảng đá. Hàng nghìn người vẫn đến để ngắm cảnh đó.",
      ],
    },
    words: [{ en: "huge", vi: "khổng lồ" }, { en: "exactly", vi: "chính xác" }, { en: "in line with", vi: "thẳng hàng với" }],
  },
  {
    id: "white-horse", name: "The White Horse", viName: "Ngựa Trắng trên đồi", kind: "landmark", ground: "land",
    at: { x: 846, y: 512 }, width: 96, height: 40,
    story: {
      en: [
        "On a green hill at Uffington, in Oxfordshire, there is a huge white horse. It is not painted: people cut through the grass to show the white chalk underneath.",
        "It is about 3,000 years old and 110 metres long. Its long, thin shape looks almost modern. You can see it best from the air or from far away.",
        "Every few years, local people clean it and add fresh chalk, so the grass doesn't cover it.",
      ],
      vi: [
        "Trên một ngọn đồi xanh ở Uffington, hạt Oxfordshire, có một con ngựa trắng khổng lồ. Nó không được sơn: người ta cắt bỏ lớp cỏ để lộ ra lớp đá phấn trắng bên dưới.",
        "Nó đã khoảng 3.000 năm tuổi và dài 110 mét. Dáng ngựa dài và mảnh trông gần như hiện đại. Bạn nhìn thấy nó rõ nhất từ trên không hoặc từ xa.",
        "Cứ vài năm, người dân địa phương lại làm sạch nó và thêm đá phấn mới để cỏ không mọc che mất.",
      ],
    },
    words: [{ en: "chalk", vi: "đá phấn" }, { en: "underneath", vi: "ở bên dưới" }, { en: "local", vi: "địa phương" }],
  },
  {
    id: "white-cliffs", name: "The White Cliffs", viName: "Vách đá trắng", kind: "landmark", ground: "coast",
    at: { x: 862, y: 684 }, width: 110, height: 76,
    story: {
      en: [
        "The White Cliffs of Dover stand on the south-east coast of England. They are made of soft white chalk and are up to 110 metres high.",
        "France is only about 33 kilometres away. On a clear day, you can see France from the top.",
        "For travellers coming home by sea, the white cliffs are the first part of England they see.",
      ],
      vi: [
        "Vách đá trắng Dover nằm ở bờ biển phía đông nam nước Anh. Chúng được tạo nên từ đá phấn trắng mềm và cao tới 110 mét.",
        "Nước Pháp chỉ cách đó khoảng 33 ki-lô-mét. Vào ngày trời quang, bạn có thể nhìn thấy nước Pháp từ trên đỉnh.",
        "Với những người đi biển trở về, vách đá trắng là phần đầu tiên của nước Anh mà họ nhìn thấy.",
      ],
    },
    words: [{ en: "cliff", vi: "vách đá" }, { en: "coast", vi: "bờ biển" }, { en: "a clear day", vi: "ngày trời quang" }],
  },
  {
    id: "glastonbury-tor", name: "Glastonbury Tor", viName: "Đồi Glastonbury Tor", kind: "landmark", ground: "land",
    at: { x: 432, y: 476 }, width: 84, height: 76,
    story: {
      en: [
        "Glastonbury Tor is a tall, lonely hill in Somerset. On top stands St Michael's Tower, all that is left of an old church.",
        "Long ago, the land around it was often flooded, so the hill looked like an island.",
        "Because of this, some people believe the Tor was the real Avalon, King Arthur's magic island.",
      ],
      vi: [
        "Glastonbury Tor là một ngọn đồi cao, đứng trơ trọi ở hạt Somerset. Trên đỉnh là tháp St Michael, phần duy nhất còn lại của một nhà thờ cổ.",
        "Ngày xưa, vùng đất xung quanh thường bị ngập nước, nên ngọn đồi trông như một hòn đảo.",
        "Vì thế, có người tin rằng Tor chính là Avalon thật, hòn đảo thần kỳ của vua Arthur.",
      ],
    },
    words: [{ en: "lonely", vi: "đơn độc, trơ trọi" }, { en: "flooded", vi: "bị ngập lụt" }, { en: "to believe", vi: "tin rằng" }],
  },
  {
    id: "st-george", name: "St George and the dragon", viName: "Thánh George và con rồng", kind: "legend", ground: "land",
    at: { x: 650, y: 170 }, width: 88, height: 50,
    story: {
      en: [
        "A dragon lived near a town and frightened everyone. The people gave it sheep to eat, and then they had nothing left to give.",
        "A brave knight called George rode by on his horse. He fought the dragon and saved the town.",
        "St George is the patron saint of England. His red cross on a white flag is England's flag, and St George's Day is on 23 April.",
      ],
      vi: [
        "Có một con rồng sống gần một thị trấn và làm mọi người khiếp sợ. Dân chúng mang cừu cho nó ăn, cho đến khi họ không còn gì để cho nữa.",
        "Một hiệp sĩ dũng cảm tên George cưỡi ngựa đi ngang qua. Ông chiến đấu với con rồng và cứu thị trấn.",
        "Thánh George là vị thánh bảo hộ của nước Anh. Chữ thập đỏ của ông trên nền cờ trắng là quốc kỳ Anh, và ngày Thánh George là ngày 23 tháng 4.",
      ],
    },
    words: [{ en: "to frighten", vi: "làm sợ hãi" }, { en: "brave", vi: "dũng cảm" }, { en: "patron saint", vi: "thánh bảo hộ" }],
  },
  {
    id: "maypole", name: "The maypole", viName: "Cột tháng Năm", kind: "custom", ground: "land",
    at: { x: 646, y: 500 }, width: 34, height: 48,
    story: {
      en: [
        "May Day, on 1 May, celebrates the start of summer. In many English villages, people put up a tall pole on the village green.",
        "Long coloured ribbons hang from the top. Children hold the ribbons and dance around the pole, in and out, until the ribbons make a pattern.",
        "There is often music, flowers and a May Queen. Some villages still do this every year.",
      ],
      vi: [
        "Ngày tháng Năm, mùng 1 tháng 5, là ngày chào đón mùa hè. Ở nhiều ngôi làng nước Anh, người ta dựng một chiếc cột cao trên bãi cỏ chung của làng.",
        "Những dải ruy băng dài nhiều màu buông xuống từ đỉnh cột. Trẻ em cầm ruy băng và nhảy múa quanh cột, đan vào đan ra, cho đến khi các dải ruy băng tạo thành hoa văn.",
        "Thường có âm nhạc, hoa và một Nữ hoàng tháng Năm. Một số làng vẫn làm điều này hằng năm.",
      ],
    },
    words: [{ en: "to celebrate", vi: "kỷ niệm, ăn mừng" }, { en: "village green", vi: "bãi cỏ chung của làng" }, { en: "ribbon", vi: "dải ruy băng" }],
  },
];
