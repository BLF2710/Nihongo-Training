// Earth & Space, a topic track (opens once C1's units are done). It is about the physical world as an interested
// reader meets it in popular science — our planet, weather and climate, energy and matter, and space — written for a
// general reader, not a science student: the challenge is the vocabulary and understanding the text, never knowledge
// of geology or physics. The environment as news and action belongs to the Health, Travel & Society track; here
// climate appears as science: how it works and how it is measured.
//
// How a lesson is written (the same as the IT and Business tracks, docs/curriculum/english/it/blueprint.ts):
// - Reading: a popular-science article, an interview with a researcher, a museum or observatory guide, a report or
//   similar a curious adult would read, using the lesson's words in context. It is the centre of the lesson.
// - Vocabulary: the words and collocations the reading needs and a learner will use to talk about science (word
//   families, collocations such as "release energy", "in orbit"), at least ten per lesson.
// - Practice: reading comprehension — main idea, details, inference, the writer's opinion — and words in context.
// - Challenge: the lesson's vocabulary (meaning, collocation, the right word for a gap).
// - Language in use: one or two short notes on the language of science (describing a process, the passive, cause
//   and effect, size and scale, predictions), not new grammar.
// Four units of five lessons and a review, then a 15-question unit test.
import type { LevelBlueprint } from "../../../../scripts/english-course/source.ts";

const REVIEW = (titleVi: string) => ({ key: "review", title: "Unit Review", titleVi });

export const blueprint: LevelBlueprint = {
  level: "EARTH",
  units: [{
    number: 1, title: "Our Planet", titleVi: "Hành tinh của chúng ta",
    description: "Read about the Earth itself: what is inside it, earthquakes, volcanoes, the oceans and the story in its rocks.",
    lessons: [
      { key: "inside-the-earth", title: "Inside the Earth", titleVi: "Cấu tạo Trái đất" },
      { key: "earthquakes", title: "When the Ground Shakes", titleVi: "Động đất" },
      { key: "volcanoes", title: "Mountains of Fire", titleVi: "Núi lửa" },
      { key: "oceans", title: "Beneath the Waves", titleVi: "Đại dương" },
      { key: "rocks-and-fossils", title: "Written in Stone", titleVi: "Đá và hoá thạch" },
      REVIEW("Ôn tập bài 1"),
    ],
  }, {
    number: 2, title: "Weather and Climate", titleVi: "Thời tiết và khí hậu",
    description: "Read about the air around us: weather, extreme weather, measuring climate, ice ages and forecasting.",
    lessons: [
      { key: "weather", title: "Reading the Skies", titleVi: "Thời tiết" },
      { key: "extreme-weather", title: "Storm Warning", titleVi: "Thời tiết cực đoan" },
      { key: "climate-science", title: "Measuring a Warming World", titleVi: "Khoa học khí hậu" },
      { key: "ice-ages", title: "When the World Froze", titleVi: "Kỷ băng hà" },
      { key: "forecasting", title: "What Will Tomorrow Bring?", titleVi: "Dự báo thời tiết" },
      REVIEW("Ôn tập bài 2"),
    ],
  }, {
    number: 3, title: "Energy and Matter", titleVi: "Năng lượng và vật chất",
    description: "Read about the physics of everyday life: energy, electricity, materials, light and sound, and forces.",
    lessons: [
      { key: "energy", title: "Power for the Future", titleVi: "Năng lượng" },
      { key: "electricity", title: "Switched On", titleVi: "Điện" },
      { key: "materials", title: "What Things Are Made Of", titleVi: "Vật liệu" },
      { key: "light-and-sound", title: "Waves All Around Us", titleVi: "Ánh sáng và âm thanh" },
      { key: "forces", title: "Why Things Fall", titleVi: "Lực và chuyển động" },
      REVIEW("Ôn tập bài 3"),
    ],
  }, {
    number: 4, title: "Space", titleVi: "Vũ trụ",
    description: "Read about what lies beyond the Earth: the solar system, stars, space exploration, life elsewhere and the universe.",
    lessons: [
      { key: "solar-system", title: "Our Neighbours", titleVi: "Hệ Mặt trời" },
      { key: "stars", title: "Lights in the Dark", titleVi: "Các vì sao" },
      { key: "space-exploration", title: "Leaving Home", titleVi: "Thám hiểm không gian" },
      { key: "life-elsewhere", title: "Is Anyone Out There?", titleVi: "Sự sống ngoài Trái đất" },
      { key: "the-universe", title: "Where It All Began", titleVi: "Nguồn gốc vũ trụ" },
      REVIEW("Ôn tập bài 4"),
    ],
  }],
};
