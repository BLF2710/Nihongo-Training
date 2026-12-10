import type { Point } from "../../lib/islandMap";

// The legends, real landmarks and old customs of England, each drawn somewhere on the English map (in map units, like
// data/world/englishMap.ts). Tapping one opens a card: its story, told in plain English (B1) in a few short
// paragraphs, the same story in Vietnamese, and a few words from it. Retold from well-known public-domain folklore and
// general facts; the Vietnamese is a draft for a native speaker to check.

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
        "In the early days of his reign, the young King Arthur fought a knight in the forest, and his sword broke in two. He was lucky to escape alive. Merlin, the old wizard who had guided him since he was a boy, said, \"Don't worry. I know where you can find a better sword.\"",
        "Merlin led him to a wide, still lake hidden among the hills. In the middle of the water, an arm dressed in white silk rose out of the lake. Its hand held a beautiful sword in a golden scabbard. A woman was walking across the water towards them: the Lady of the Lake. She told Arthur that the sword was his, and that its name was Excalibur.",
        "Arthur rowed out in a little boat and took it. Merlin then asked him, \"Which do you like better, the sword or the scabbard?\" \"The sword, of course,\" said Arthur. \"Then you are wrong,\" said Merlin. \"While you wear the scabbard, you will never lose blood, however badly you are hurt.\"",
        "Many years later, Arthur lay dying after his last battle. He asked his knight Sir Bedivere to throw Excalibur back into the lake. Twice Bedivere could not do it, because the sword was too beautiful, and he hid it in the grass. The third time he threw it far out over the water. A hand rose up, caught the sword, waved it three times and pulled it down under the lake for ever.",
      ],
      vi: [
        "Vào những năm đầu trị vì, vua Arthur trẻ tuổi đấu với một hiệp sĩ trong rừng, và thanh kiếm của ông gãy làm đôi. Ông may mắn thoát chết. Merlin, vị phù thủy già đã dìu dắt ông từ khi còn bé, nói: \"Đừng lo. Ta biết nơi con có thể tìm được một thanh kiếm tốt hơn.\"",
        "Merlin dẫn ông đến một hồ nước rộng, phẳng lặng, ẩn giữa những ngọn đồi. Giữa mặt hồ, một cánh tay khoác lụa trắng nhô lên khỏi nước. Bàn tay ấy cầm một thanh kiếm tuyệt đẹp trong bao kiếm bằng vàng. Một người phụ nữ đang bước trên mặt nước về phía họ: đó là Nàng tiên Hồ. Nàng nói với Arthur rằng thanh kiếm là của ông, và tên nó là Excalibur.",
        "Arthur chèo một chiếc thuyền nhỏ ra lấy kiếm. Rồi Merlin hỏi: \"Con thích cái nào hơn, thanh kiếm hay bao kiếm?\" \"Tất nhiên là thanh kiếm,\" Arthur đáp. \"Vậy là con sai rồi,\" Merlin nói. \"Chừng nào con còn đeo bao kiếm này, con sẽ không bao giờ mất máu, dù bị thương nặng đến đâu.\"",
        "Nhiều năm sau, Arthur nằm hấp hối sau trận chiến cuối cùng. Ông nhờ hiệp sĩ Bedivere ném Excalibur trở lại hồ. Hai lần Bedivere không nỡ làm, vì thanh kiếm quá đẹp, nên anh giấu nó trong cỏ. Đến lần thứ ba, anh ném nó thật xa ra giữa hồ. Một bàn tay nhô lên, bắt lấy thanh kiếm, vung nó ba lần rồi kéo nó xuống lòng hồ mãi mãi.",
      ],
    },
    words: [{ en: "reign", vi: "triều đại, thời gian trị vì" }, { en: "scabbard", vi: "bao kiếm" }, { en: "to guide", vi: "dẫn dắt, chỉ đường" }, { en: "for ever", vi: "mãi mãi" }],
  },
  {
    id: "sword-in-the-stone", name: "The sword in the stone", viName: "Thanh gươm trong đá", kind: "legend", ground: "land",
    at: { x: 600, y: 340 }, width: 36, height: 45,
    story: {
      en: [
        "When King Uther died, he left no son that anyone knew about, and the great lords of England began to fight over who should rule. Then, one winter morning, people found something strange outside a church in London: a huge stone with a sword pushed deep into it. Gold letters on the stone said: \"Whoever pulls this sword out of this stone is the true king of all England.\"",
        "Every lord and knight in the land wanted to try. They pulled and pulled until their faces turned red, but the sword did not move at all.",
        "On New Year's Day there was a great tournament. A young knight called Sir Kay arrived and realised that he had left his sword at home. He sent Arthur, his younger brother and servant, to fetch it. But the house was locked, so Arthur hurried to the churchyard instead, pulled the sword from the stone without any trouble, and ran back with it.",
        "Sir Kay knew the sword at once. Their father, Sir Ector, made Arthur put it back and pull it out again in front of everyone, and he did it easily every time. Then Sir Ector knelt down and told him the truth: Arthur was not really his son. He was the son of King Uther, and now he was king.",
      ],
      vi: [
        "Khi vua Uther qua đời, ông không để lại người con trai nào mà mọi người biết đến, và các lãnh chúa lớn của nước Anh bắt đầu tranh giành xem ai sẽ cai trị. Rồi một buổi sáng mùa đông, người ta thấy một điều lạ trước một nhà thờ ở London: một tảng đá khổng lồ với thanh gươm cắm sâu vào trong. Dòng chữ vàng trên đá viết: \"Ai rút được thanh gươm này ra khỏi tảng đá chính là vị vua thật sự của toàn nước Anh.\"",
        "Mọi lãnh chúa và hiệp sĩ trong vương quốc đều muốn thử. Họ kéo mãi, kéo mãi đến đỏ cả mặt, nhưng thanh gươm không hề nhúc nhích.",
        "Vào ngày đầu năm mới có một cuộc đấu võ lớn. Một hiệp sĩ trẻ tên Kay đến nơi thì nhận ra mình để quên kiếm ở nhà. Anh sai Arthur, cậu em trai kiêm người hầu của mình, về lấy. Nhưng nhà đã khóa cửa, nên Arthur vội chạy ra sân nhà thờ, rút thanh gươm khỏi tảng đá mà chẳng chút khó khăn, rồi chạy về đưa cho anh.",
        "Kay nhận ra thanh gươm ngay lập tức. Cha của họ, hiệp sĩ Ector, bảo Arthur cắm nó trở lại rồi rút ra lần nữa trước mặt mọi người, và lần nào cậu cũng làm được dễ dàng. Khi ấy Ector quỳ xuống và nói ra sự thật: Arthur không phải con ruột của ông. Cậu là con trai của vua Uther, và giờ cậu là vua.",
      ],
    },
    words: [{ en: "lord", vi: "lãnh chúa" }, { en: "tournament", vi: "cuộc đấu võ, giải đấu" }, { en: "to fetch", vi: "đi lấy về" }, { en: "to kneel (knelt)", vi: "quỳ xuống" }],
  },
  {
    id: "avalon", name: "Avalon", viName: "Đảo Avalon", kind: "legend", ground: "islet",
    at: { x: 190, y: 168 }, width: 84, height: 50,
    story: {
      en: [
        "Avalon is a magic island that you cannot find on any real map. Its name may mean \"the island of apples\", because apple trees grow there all through the year, covered in flowers and fruit at the same time. Mist hangs over the water around it, so only those who are invited can find the way.",
        "In the old stories, Avalon is the home of Morgan le Fay, a powerful enchantress who knew everything about healing. It was there, some say, that Arthur's sword Excalibur was made.",
        "At the end of his life, King Arthur fought his last battle, at Camlann, against the traitor Mordred. Arthur won, but he was terribly wounded. A black boat came quietly across the water, carrying three queens dressed in black. They laid the king down in the boat and carried him away into the mist, to be healed on Avalon.",
        "Nobody ever found Arthur's grave, so people began to say that he never died. He is only sleeping on Avalon, they say, and one day, when England is in great danger, he will wake up and come back. That is why he is sometimes called \"the once and future king\".",
      ],
      vi: [
        "Avalon là một hòn đảo thần kỳ mà bạn không thể tìm thấy trên bất kỳ tấm bản đồ thật nào. Tên của nó có thể mang nghĩa \"hòn đảo của những cây táo\", vì táo mọc ở đó quanh năm, vừa trổ hoa vừa kết trái cùng một lúc. Sương mù bao phủ mặt nước xung quanh, nên chỉ những ai được mời mới tìm thấy đường đến.",
        "Trong các câu chuyện xưa, Avalon là nơi ở của Morgan le Fay, một nữ pháp sư quyền năng hiểu biết mọi điều về chữa bệnh. Có người kể rằng chính ở đó, thanh kiếm Excalibur của Arthur đã được rèn nên.",
        "Cuối đời, vua Arthur đánh trận cuối cùng ở Camlann, chống lại kẻ phản bội Mordred. Arthur chiến thắng, nhưng bị thương rất nặng. Một chiếc thuyền đen lặng lẽ lướt qua mặt nước, chở ba nữ hoàng mặc áo đen. Họ đặt nhà vua nằm xuống thuyền rồi đưa ông đi vào trong sương mù, đến Avalon để chữa lành vết thương.",
        "Không ai từng tìm thấy mộ của Arthur, nên người ta bắt đầu nói rằng ông chưa bao giờ chết. Họ bảo ông chỉ đang ngủ trên đảo Avalon, và một ngày nào đó, khi nước Anh gặp hiểm nguy lớn, ông sẽ thức dậy và trở về. Vì thế đôi khi người ta gọi ông là \"vị vua của ngày xưa và của mai sau\".",
      ],
    },
    words: [{ en: "mist", vi: "sương mù" }, { en: "enchantress", vi: "nữ phù thủy, nữ pháp sư" }, { en: "traitor", vi: "kẻ phản bội" }, { en: "wounded", vi: "bị thương" }],
  },
  {
    id: "sherwood", name: "Sherwood Forest", viName: "Rừng Sherwood", kind: "legend", ground: "land",
    at: { x: 800, y: 606 }, width: 70, height: 62,
    story: {
      en: [
        "Long ago, deep in Sherwood Forest, lived an outlaw called Robin Hood. He wore green so that he could hide among the trees, and he was the finest archer in all England: people said he could split an arrow that was already in the target.",
        "Robin was not an ordinary thief. The cruel Sheriff of Nottingham and the greedy lords took so much money from the poor that families went hungry. So Robin and his band, the Merry Men, waited by the forest roads for rich travellers, took their gold, and gave it to the people who needed it.",
        "His friends became famous too. There was Little John, a giant of a man, who met Robin on a narrow bridge. Neither would step back, so they fought with wooden staffs until Robin fell into the river, laughing, and asked him to join the band. There was also Friar Tuck, a cheerful monk, and Maid Marian, who was as brave as any of them.",
        "Sherwood Forest is a real place in Nottinghamshire. In the middle stands the Major Oak, a giant tree that is between 800 and 1,000 years old. Its long, heavy branches are now held up by supports, and the story says that Robin and his men once hid inside its hollow trunk.",
      ],
      vi: [
        "Ngày xưa, sâu trong rừng Sherwood có một kẻ sống ngoài vòng pháp luật tên là Robin Hood. Anh mặc đồ xanh lá để ẩn mình giữa cây cối, và anh là cung thủ giỏi nhất nước Anh: người ta kể anh có thể bắn chẻ đôi một mũi tên đang cắm sẵn trên bia.",
        "Robin không phải một tên trộm bình thường. Viên quận trưởng độc ác của Nottingham và các lãnh chúa tham lam bòn rút của người nghèo nhiều đến mức nhiều gia đình phải chịu đói. Vì thế Robin cùng nhóm bạn của mình, những người được gọi là Merry Men, rình bên những con đường trong rừng chờ các lữ khách giàu có, lấy vàng của họ và chia cho những người đang cần.",
        "Bạn bè của anh cũng trở nên nổi tiếng. Có Little John, một người to lớn như người khổng lồ, gặp Robin trên một cây cầu hẹp. Không ai chịu lùi bước, nên họ đánh nhau bằng gậy gỗ cho đến khi Robin ngã xuống sông, bật cười và mời John gia nhập nhóm. Còn có thầy tu Tuck vui tính, và cô Marian, người dũng cảm chẳng kém ai.",
        "Rừng Sherwood là một nơi có thật ở hạt Nottinghamshire. Ở giữa rừng là cây sồi Major Oak, một cây khổng lồ khoảng 800 đến 1.000 năm tuổi. Những cành dài và nặng của nó giờ phải có cột chống đỡ, và chuyện kể rằng Robin cùng người của anh từng trốn trong thân cây rỗng ấy.",
      ],
    },
    words: [{ en: "outlaw", vi: "kẻ sống ngoài vòng pháp luật" }, { en: "archer", vi: "cung thủ" }, { en: "greedy", vi: "tham lam" }, { en: "hollow", vi: "rỗng" }],
  },
  {
    id: "stonehenge", name: "Stonehenge", viName: "Bãi đá Stonehenge", kind: "landmark", ground: "land",
    at: { x: 266, y: 538 }, width: 64, height: 30,
    story: {
      en: [
        "On the wide, open grassland of Salisbury Plain, in Wiltshire, stands a great ring of stones. People began building Stonehenge about 5,000 years ago, long before anyone in Britain could write, and they kept changing it for more than a thousand years.",
        "The biggest stones, called sarsens, are taller than two men and weigh as much as four elephants. They came from hills about 25 kilometres away. The smaller \"bluestones\" travelled even further: more than 200 kilometres, from the mountains of Wales. Nobody knows exactly how people moved them without wheels or machines. They probably used wooden sledges, ropes and a great deal of hard work.",
        "The builders also joined the stones together like pieces of furniture, so that the flat stones on top would not fall off. Some of them have stood there, safe, for 4,500 years.",
        "Why did they build it? We are still not sure. It may have been a temple, a place to bury the dead, or a kind of calendar. On the longest day of summer, the sun rises in line with the stones, and every June thousands of people still come to watch the sunrise there.",
      ],
      vi: [
        "Trên đồng cỏ rộng mênh mông của cao nguyên Salisbury, hạt Wiltshire, có một vòng tròn đá khổng lồ. Con người bắt đầu xây Stonehenge khoảng 5.000 năm trước, rất lâu trước khi có ai ở nước Anh biết viết chữ, và họ tiếp tục thay đổi nó trong hơn một nghìn năm.",
        "Những tảng đá lớn nhất, gọi là đá sarsen, cao hơn hai người đàn ông và nặng bằng bốn con voi. Chúng được mang đến từ những ngọn đồi cách đó khoảng 25 ki-lô-mét. Những tảng \"đá xanh\" nhỏ hơn còn đi xa hơn nữa: hơn 200 ki-lô-mét, từ vùng núi xứ Wales. Không ai biết chính xác người xưa đã di chuyển chúng thế nào khi không có bánh xe hay máy móc. Có lẽ họ dùng xe trượt bằng gỗ, dây thừng và rất nhiều công sức.",
        "Những người xây dựng còn ghép các tảng đá với nhau như các bộ phận của đồ gỗ, để những phiến đá phẳng đặt bên trên không bị rơi xuống. Một số tảng đã đứng vững ở đó suốt 4.500 năm.",
        "Vì sao họ xây nó? Đến nay chúng ta vẫn chưa chắc chắn. Có thể đó là một ngôi đền, một nơi chôn cất người chết, hoặc một kiểu lịch. Vào ngày dài nhất của mùa hè, mặt trời mọc thẳng hàng với những tảng đá, và mỗi tháng Sáu hàng nghìn người vẫn đến đó để ngắm bình minh.",
      ],
    },
    words: [{ en: "to weigh", vi: "nặng (bao nhiêu)" }, { en: "sledge", vi: "xe trượt" }, { en: "to bury", vi: "chôn cất" }, { en: "in line with", vi: "thẳng hàng với" }],
  },
  {
    id: "white-horse", name: "The White Horse", viName: "Ngựa Trắng trên đồi", kind: "landmark", ground: "land",
    at: { x: 846, y: 512 }, width: 96, height: 40,
    story: {
      en: [
        "High on a green hill at Uffington, in Oxfordshire, a white horse gallops across the grass. It is not painted. Long ago, people dug deep lines into the hillside and filled them with white chalk, so that the horse shines against the green.",
        "It is about 3,000 years old, which makes it the oldest of the white horses on England's hills, and it is 110 metres long. Its shape is strange and beautiful: a long, thin body, legs that do not quite join it, and a head like a bird's beak. It looks almost like modern art.",
        "Standing next to it, you can hardly see what it is. The best view is from the air, or from the villages across the valley. Just below it is a small hill with a flat top called Dragon Hill. Local people say that this is where St George killed the dragon, and that grass has never grown on the spot where its blood fell.",
        "A horse made of chalk would soon disappear under grass and weeds. So, for hundreds of years, the people of the area have come together to clean it. In the past, this was a big celebration with games, food and music. Today, volunteers still climb the hill with hammers and buckets of fresh chalk to keep the horse white.",
      ],
      vi: [
        "Trên một ngọn đồi xanh cao ở Uffington, hạt Oxfordshire, có một con ngựa trắng đang phi nước đại trên thảm cỏ. Nó không được sơn. Từ rất lâu, người ta đã đào những rãnh sâu vào sườn đồi và lấp đầy chúng bằng đá phấn trắng, để con ngựa nổi bật trên nền xanh.",
        "Nó đã khoảng 3.000 năm tuổi, là con ngựa lâu đời nhất trong số những con ngựa trắng trên các ngọn đồi nước Anh, và dài 110 mét. Hình dáng của nó lạ mà đẹp: thân dài và mảnh, những cái chân không hẳn nối liền với thân, và cái đầu giống mỏ chim. Trông nó gần như một tác phẩm nghệ thuật hiện đại.",
        "Đứng ngay cạnh nó, bạn khó mà nhận ra đó là gì. Cách ngắm đẹp nhất là từ trên không, hoặc từ những ngôi làng bên kia thung lũng. Ngay bên dưới là một ngọn đồi nhỏ có đỉnh bằng phẳng gọi là Đồi Rồng. Người dân địa phương kể rằng đây là nơi Thánh George giết con rồng, và cỏ chưa bao giờ mọc ở chỗ máu nó đổ xuống.",
        "Một con ngựa làm bằng đá phấn sẽ sớm biến mất dưới cỏ và cỏ dại. Vì vậy, suốt hàng trăm năm, người dân trong vùng đã cùng nhau làm sạch nó. Ngày xưa, đó là một lễ hội lớn với trò chơi, đồ ăn và âm nhạc. Ngày nay, các tình nguyện viên vẫn leo lên đồi với búa và những xô đá phấn mới để giữ cho con ngựa luôn trắng.",
      ],
    },
    words: [{ en: "to gallop", vi: "phi nước đại" }, { en: "chalk", vi: "đá phấn" }, { en: "valley", vi: "thung lũng" }, { en: "volunteer", vi: "tình nguyện viên" }],
  },
  {
    id: "white-cliffs", name: "The White Cliffs", viName: "Vách đá trắng", kind: "landmark", ground: "coast",
    at: { x: 862, y: 684 }, width: 110, height: 76,
    story: {
      en: [
        "On the south-east coast of England, near the port of Dover, tall white cliffs rise straight up out of the sea. In some places they are 110 metres high, about as tall as a thirty-storey building, and the grass on top runs right to the edge.",
        "Their white colour comes from chalk, and the chalk comes from life. Millions of years ago, this land lay under a warm sea full of tiny living things with shells. When they died, their shells fell to the sea floor, slowly, year after year, until they made a thick white layer that later rose above the water.",
        "Here, England and France are closest: only about 33 kilometres apart. On a clear day you can see the French coast from the top. For hundreds of years, the white cliffs were the first part of England that travellers saw as they came home by sea, so they became a symbol of home. During the Second World War, soldiers and their families sang a famous song about them.",
        "The cliffs are not as strong as they look. Wind, rain and waves wear the soft chalk away, and sometimes large pieces fall into the sea. So walkers along the top are always told to stay well back from the edge.",
      ],
      vi: [
        "Trên bờ biển phía đông nam nước Anh, gần cảng Dover, những vách đá trắng cao sừng sững dựng thẳng lên từ mặt biển. Có những chỗ cao tới 110 mét, cao xấp xỉ một tòa nhà ba mươi tầng, và thảm cỏ trên đỉnh trải dài đến tận mép vực.",
        "Màu trắng của chúng đến từ đá phấn, và đá phấn đến từ sự sống. Hàng triệu năm trước, vùng đất này nằm dưới một vùng biển ấm đầy những sinh vật nhỏ bé có vỏ. Khi chúng chết, vỏ của chúng rơi xuống đáy biển, chậm rãi, năm này qua năm khác, cho đến khi tạo thành một lớp trắng dày, về sau nhô lên khỏi mặt nước.",
        "Ở đây, nước Anh và nước Pháp gần nhau nhất: chỉ cách nhau khoảng 33 ki-lô-mét. Vào ngày trời quang, bạn có thể nhìn thấy bờ biển nước Pháp từ trên đỉnh. Suốt hàng trăm năm, vách đá trắng là phần đầu tiên của nước Anh mà những người đi biển trông thấy khi trở về, nên chúng trở thành biểu tượng của quê nhà. Trong Chiến tranh thế giới thứ hai, binh lính và gia đình họ đã hát một bài hát nổi tiếng về những vách đá này.",
        "Những vách đá không vững chắc như vẻ bề ngoài. Gió, mưa và sóng biển bào mòn lớp đá phấn mềm, và đôi khi những mảng lớn rơi xuống biển. Vì vậy người đi bộ trên đỉnh luôn được dặn phải đứng thật xa mép vực.",
      ],
    },
    words: [{ en: "cliff", vi: "vách đá" }, { en: "layer", vi: "lớp" }, { en: "symbol", vi: "biểu tượng" }, { en: "to wear away", vi: "bào mòn" }],
  },
  {
    id: "glastonbury-tor", name: "Glastonbury Tor", viName: "Đồi Glastonbury Tor", kind: "landmark", ground: "land",
    at: { x: 432, y: 476 }, width: 84, height: 76,
    story: {
      en: [
        "In Somerset, a tall, lonely hill rises out of flat green fields. This is Glastonbury Tor. You can see it from many kilometres away, and on top of it stands a single stone tower with nothing around it.",
        "The tower is all that is left of St Michael's Church. The first church on the hill was destroyed by an earthquake in 1275. The second one was closed and pulled down in the 1500s, when King Henry VIII shut England's monasteries, and only its tower was left standing.",
        "Around the sides of the Tor run strange steps, like a giant staircase. Nobody is sure who made them. They may be old farm fields, or the paths of an ancient maze that people once walked as a kind of prayer.",
        "Long ago, before the land was drained, the fields around the Tor were often under water, and the hill looked like an island in the mist. That is why many people believe that this was Avalon, King Arthur's magic island. In 1191, the monks of nearby Glastonbury Abbey even said that they had found the graves of Arthur and his queen, Guinevere.",
      ],
      vi: [
        "Ở hạt Somerset, một ngọn đồi cao, đứng trơ trọi vươn lên giữa những cánh đồng xanh bằng phẳng. Đó là đồi Glastonbury Tor. Bạn có thể nhìn thấy nó từ cách xa nhiều ki-lô-mét, và trên đỉnh chỉ có một ngọn tháp đá đứng một mình.",
        "Ngọn tháp là tất cả những gì còn lại của nhà thờ St Michael. Nhà thờ đầu tiên trên đồi bị một trận động đất phá hủy vào năm 1275. Nhà thờ thứ hai bị đóng cửa và phá bỏ vào những năm 1500, khi vua Henry VIII giải thể các tu viện ở nước Anh, và chỉ còn ngọn tháp đứng lại.",
        "Quanh sườn đồi có những bậc lạ lùng, giống như một cầu thang khổng lồ. Không ai chắc ai đã tạo ra chúng. Có thể đó là những ruộng bậc thang thời xưa, hoặc lối đi của một mê cung cổ mà người ta từng bước theo như một cách cầu nguyện.",
        "Ngày xưa, trước khi đất được tháo nước, những cánh đồng quanh đồi thường bị ngập, và ngọn đồi trông như một hòn đảo giữa sương mù. Vì thế nhiều người tin rằng đây chính là Avalon, hòn đảo thần kỳ của vua Arthur. Năm 1191, các tu sĩ của tu viện Glastonbury gần đó còn nói rằng họ đã tìm thấy mộ của Arthur và hoàng hậu Guinevere.",
      ],
    },
    words: [{ en: "earthquake", vi: "động đất" }, { en: "monastery", vi: "tu viện" }, { en: "maze", vi: "mê cung" }, { en: "to drain", vi: "tháo nước, làm khô" }],
  },
  {
    id: "st-george", name: "St George and the dragon", viName: "Thánh George và con rồng", kind: "legend", ground: "land",
    at: { x: 650, y: 170 }, width: 88, height: 50,
    story: {
      en: [
        "Once, a terrible dragon made its home in a lake near a town. Its breath was poisonous, and the people were so afraid that they fed it two sheep every day to keep it calm. When the sheep ran out, they had to give it a person instead, chosen by drawing names. One sad day, the name that was drawn was the king's own daughter.",
        "The princess walked down to the lake alone. Just then, a knight called George rode past on his white horse and asked her why she was crying. When she told him, he promised to help her.",
        "As the dragon rose out of the water, George made the sign of the cross, charged at it and wounded it badly with his long spear. Then he asked the princess for her belt, put it around the dragon's neck, and she led the creature into the town as if it were a little dog. The people were amazed, and George finished the dragon off in front of them all.",
        "The real George was probably a Roman soldier who died about 1,700 years ago and never visited England. But his story of courage made him England's patron saint. His red cross on a white background is England's flag, and St George's Day is celebrated on 23 April.",
      ],
      vi: [
        "Ngày xưa, có một con rồng khủng khiếp làm tổ trong hồ nước gần một thị trấn. Hơi thở của nó có độc, và dân chúng sợ đến mức mỗi ngày phải cho nó ăn hai con cừu để nó yên. Khi hết cừu, họ phải nộp một người thay thế, được chọn bằng cách bốc thăm. Vào một ngày buồn, cái tên được bốc trúng lại chính là con gái của nhà vua.",
        "Nàng công chúa một mình đi xuống hồ. Đúng lúc đó, một hiệp sĩ tên George cưỡi con ngựa trắng đi ngang qua và hỏi vì sao nàng khóc. Khi nghe nàng kể, chàng hứa sẽ giúp nàng.",
        "Khi con rồng trồi lên khỏi mặt nước, George làm dấu thánh giá, lao tới và dùng ngọn giáo dài đâm nó bị thương nặng. Rồi chàng xin công chúa chiếc thắt lưng, buộc quanh cổ con rồng, và nàng dắt con vật vào thị trấn như dắt một chú chó nhỏ. Dân chúng vô cùng kinh ngạc, và George kết liễu con rồng trước mặt mọi người.",
        "George ngoài đời thật có lẽ là một người lính La Mã qua đời khoảng 1.700 năm trước và chưa từng đến nước Anh. Nhưng câu chuyện về lòng dũng cảm của ông đã khiến ông trở thành vị thánh bảo hộ của nước Anh. Chữ thập đỏ của ông trên nền trắng là quốc kỳ Anh, và ngày Thánh George được kỷ niệm vào ngày 23 tháng 4.",
      ],
    },
    words: [{ en: "poisonous", vi: "có độc" }, { en: "to charge", vi: "lao tới tấn công" }, { en: "courage", vi: "lòng dũng cảm" }, { en: "patron saint", vi: "thánh bảo hộ" }],
  },
  {
    id: "maypole", name: "The maypole", viName: "Cột tháng Năm", kind: "custom", ground: "land",
    at: { x: 646, y: 500 }, width: 34, height: 48,
    story: {
      en: [
        "For hundreds of years, English villages have welcomed the summer on May Day, the first day of May. Early in the morning, people went out into the fields and woods to gather flowers and green branches, and they decorated their doors and windows with them.",
        "In the middle of the village green, the open grassy space at the heart of the village, they put up a maypole: a tall wooden pole, painted and covered with flowers. Some villages were so proud of theirs that they tried to steal the maypole from the next village.",
        "In the 1800s, a new dance became popular. Long coloured ribbons hang from the top of the pole, and each dancer holds one. Half go one way and half go the other, passing in and out, until the ribbons are woven into a pattern down the pole. Then they dance the other way to undo it.",
        "There was more to the day, too. A girl was chosen as the May Queen and crowned with flowers, and Morris dancers, with bells on their legs and white handkerchiefs in their hands, jumped and stamped to the music. Many villages still celebrate May Day this way, and today the first Monday in May is a public holiday.",
      ],
      vi: [
        "Suốt hàng trăm năm, các ngôi làng ở nước Anh chào đón mùa hè vào Ngày tháng Năm, mùng 1 tháng 5. Từ sáng sớm, người ta ra đồng, vào rừng hái hoa và bẻ những cành lá xanh, rồi dùng chúng trang trí cửa ra vào và cửa sổ.",
        "Giữa bãi cỏ chung của làng, khoảng đất cỏ rộng ở trung tâm ngôi làng, họ dựng một cây cột tháng Năm: một cây cột gỗ cao, được sơn màu và phủ đầy hoa. Có những làng tự hào về cây cột của mình đến mức còn tìm cách lấy trộm cột của làng bên cạnh.",
        "Vào những năm 1800, một điệu nhảy mới trở nên phổ biến. Những dải ruy băng dài nhiều màu buông xuống từ đỉnh cột, và mỗi người nhảy cầm một dải. Một nửa đi theo chiều này, một nửa đi theo chiều kia, luồn ra luồn vào, cho đến khi các dải ruy băng đan thành hoa văn dọc thân cột. Sau đó họ nhảy theo chiều ngược lại để gỡ nó ra.",
        "Ngày hội còn nhiều điều khác nữa. Một cô gái được chọn làm Nữ hoàng tháng Năm và được đội vòng hoa, còn những người nhảy Morris, chân đeo chuông, tay cầm khăn tay trắng, nhảy và dậm chân theo điệu nhạc. Nhiều làng vẫn kỷ niệm Ngày tháng Năm theo cách này, và ngày nay thứ Hai đầu tiên của tháng 5 là một ngày nghỉ lễ.",
      ],
    },
    words: [{ en: "to gather", vi: "hái, thu gom" }, { en: "village green", vi: "bãi cỏ chung của làng" }, { en: "to weave (woven)", vi: "đan, dệt" }, { en: "public holiday", vi: "ngày nghỉ lễ" }],
  },
];
