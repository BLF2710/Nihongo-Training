// Health, Travel & Society, a topic track (opens once C1's units are done). It is about the world around a learner as
// they meet it in everyday life and the news — looking after their health, travelling, the environment as a cause
// people act on, and the news and the society it reports — written for a general reader. The body and the climate as
// science belong to the Life Sciences and Earth & Space tracks; here they appear as daily life, choices and debate:
// seeing a doctor, booking a trip, cutting plastic, judging a headline.
//
// How a lesson is written (the same as the IT and Business tracks, docs/curriculum/english/it/blueprint.ts):
// - Reading: a news article, an opinion piece, a travel guide, an email, an interview, a blog post or similar an adult
//   would read, using the lesson's words in context. It is the centre of the lesson.
// - Vocabulary: the words and collocations the reading needs and a learner will use in daily life and discussion
//   (collocations such as "make an appointment", "raise awareness"), at least ten per lesson.
// - Practice: reading comprehension — main idea, details, inference, the writer's opinion — and words in context.
// - Challenge: the lesson's vocabulary (meaning, collocation, the right word for a gap).
// - Language in use: one or two short notes on the language of everyday situations and debate (giving advice,
//   complaining politely, persuading, reporting what people said), not new grammar.
// Four units of five lessons and a review, then a 15-question unit test.
import type { LevelBlueprint } from "../../../../scripts/english-course/source.ts";

const REVIEW = (titleVi: string) => ({ key: "review", title: "Unit Review", titleVi });

export const blueprint: LevelBlueprint = {
  level: "SOCIETY",
  units: [{
    number: 1, title: "Health and Wellbeing", titleVi: "Sức khoẻ và đời sống",
    description: "Read about looking after your health: seeing a doctor, medicines, mental health, staying active and public health.",
    lessons: [
      { key: "at-the-doctor", title: "Seeing a Doctor", titleVi: "Đi khám bệnh" },
      { key: "medicine", title: "At the Pharmacy", titleVi: "Thuốc và nhà thuốc" },
      { key: "mental-health", title: "It's OK Not to Be OK", titleVi: "Sức khoẻ tinh thần" },
      { key: "staying-active", title: "Move More, Sit Less", titleVi: "Vận động" },
      { key: "public-health", title: "Health for Everyone", titleVi: "Y tế cộng đồng" },
      REVIEW("Ôn tập bài 1"),
    ],
  }, {
    number: 2, title: "Travel", titleVi: "Du lịch",
    description: "Read about travelling well: planning a trip, airports, places to stay, when things go wrong and responsible tourism.",
    lessons: [
      { key: "planning-a-trip", title: "Getting Ready to Go", titleVi: "Lên kế hoạch chuyến đi" },
      { key: "at-the-airport", title: "Ready for Take-off", titleVi: "Ở sân bay" },
      { key: "accommodation", title: "A Place to Stay", titleVi: "Chỗ ở" },
      { key: "travel-problems", title: "When Things Go Wrong", titleVi: "Sự cố khi đi du lịch" },
      { key: "responsible-tourism", title: "Leave Only Footprints", titleVi: "Du lịch có trách nhiệm" },
      REVIEW("Ôn tập bài 2"),
    ],
  }, {
    number: 3, title: "The Environment in Action", titleVi: "Hành động vì môi trường",
    description: "Read about the environment as a cause: pollution, plastic, climate action, green cities and the choices we make as consumers.",
    lessons: [
      { key: "air-pollution", title: "The Air We Breathe", titleVi: "Ô nhiễm không khí" },
      { key: "plastic", title: "A Sea of Plastic", titleVi: "Rác thải nhựa" },
      { key: "climate-action", title: "What Can We Do?", titleVi: "Hành động vì khí hậu" },
      { key: "green-cities", title: "Cities of the Future", titleVi: "Thành phố xanh" },
      { key: "consumer-choices", title: "Buy Less, Choose Well", titleVi: "Tiêu dùng bền vững" },
      REVIEW("Ôn tập bài 3"),
    ],
  }, {
    number: 4, title: "News and Society", titleVi: "Tin tức và xã hội",
    description: "Read about the news and the society it reports: how news works, misinformation, life online, cities and migration, and equality.",
    lessons: [
      { key: "the-news", title: "Making the Headlines", titleVi: "Tin tức" },
      { key: "misinformation", title: "Can You Believe It?", titleVi: "Tin giả" },
      { key: "life-online", title: "Always Connected", titleVi: "Cuộc sống trực tuyến" },
      { key: "moving-to-the-city", title: "Bright Lights, Big City", titleVi: "Đô thị hoá và di cư" },
      { key: "equality", title: "A Fair Chance", titleVi: "Bình đẳng" },
      REVIEW("Ôn tập bài 4"),
    ],
  }],
};
