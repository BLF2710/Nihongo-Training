// Life Sciences, a topic track (opens once C1's units are done). It is about living things as an interested reader
// meets them in popular science — the body, the mind, genes and evolution, and the natural world — written for a
// general reader, not a biology student: the challenge is the vocabulary and understanding the text, never knowledge
// of biology. Health as everyday life (doctors, illness, staying fit) belongs to the Health, Travel & Society track;
// here the body appears as science: how it works and how we found out.
//
// How a lesson is written (the same as the IT and Business tracks, docs/curriculum/english/it/blueprint.ts):
// - Reading: a popular-science article, an interview with a researcher, a museum guide, a report or similar a curious
//   adult would read, using the lesson's words in context. It is the centre of the lesson.
// - Vocabulary: the words and collocations the reading needs and a learner will use to talk about science (word
//   families, collocations such as "carry out a study", "be linked to"), at least ten per lesson.
// - Practice: reading comprehension — main idea, details, inference, the writer's opinion — and words in context.
// - Challenge: the lesson's vocabulary (meaning, collocation, the right word for a gap).
// - Language in use: one or two short notes on the language of science (describing a process, cause and effect,
//   hedging a claim, comparing), not new grammar.
// Four units of five lessons and a review, then a 15-question unit test.
import type { LevelBlueprint } from "../../../../scripts/english-course/source.ts";

const REVIEW = (titleVi: string) => ({ key: "review", title: "Unit Review", titleVi });

export const blueprint: LevelBlueprint = {
  level: "LIFE",
  units: [{
    number: 1, title: "The Human Body", titleVi: "Cơ thể con người",
    description: "Read about how the body works: its systems, the heart, the immune system, sleep and food.",
    lessons: [
      { key: "the-body", title: "A Body at Work", titleVi: "Các hệ cơ quan" },
      { key: "the-heart", title: "Every Beat", titleVi: "Tim và tuần hoàn" },
      { key: "immune-system", title: "Our Invisible Army", titleVi: "Hệ miễn dịch" },
      { key: "sleep", title: "The Science of Sleep", titleVi: "Giấc ngủ" },
      { key: "food-and-energy", title: "Fuel for Life", titleVi: "Dinh dưỡng và năng lượng" },
      REVIEW("Ôn tập bài 1"),
    ],
  }, {
    number: 2, title: "The Mind", titleVi: "Trí óc",
    description: "Read about the brain and behaviour: how we think, remember, feel, learn and form habits.",
    lessons: [
      { key: "the-brain", title: "Thinking About Thinking", titleVi: "Bộ não" },
      { key: "memory", title: "Remember This", titleVi: "Trí nhớ" },
      { key: "emotions", title: "How We Feel", titleVi: "Cảm xúc" },
      { key: "learning", title: "A Brain That Changes", titleVi: "Não bộ và việc học" },
      { key: "habits", title: "Creatures of Habit", titleVi: "Thói quen" },
      REVIEW("Ôn tập bài 2"),
    ],
  }, {
    number: 3, title: "Genes and Evolution", titleVi: "Gen và tiến hoá",
    description: "Read about how life is passed on and changes: genes, DNA, evolution, human origins and gene technology.",
    lessons: [
      { key: "genetics", title: "It's in Your Genes", titleVi: "Di truyền học" },
      { key: "dna", title: "The Code of Life", titleVi: "DNA" },
      { key: "evolution", title: "Survival of the Fittest", titleVi: "Tiến hoá" },
      { key: "human-origins", title: "Where We Came From", titleVi: "Nguồn gốc loài người" },
      { key: "gene-technology", title: "Editing Life", titleVi: "Công nghệ gen" },
      REVIEW("Ôn tập bài 3"),
    ],
  }, {
    number: 4, title: "The Natural World", titleVi: "Thế giới tự nhiên",
    description: "Read about life around us: ecosystems, animal behaviour, plants, microbes and biodiversity.",
    lessons: [
      { key: "ecosystems", title: "Everything Is Connected", titleVi: "Hệ sinh thái" },
      { key: "animal-behaviour", title: "Animal Minds", titleVi: "Tập tính động vật" },
      { key: "plants", title: "Green Power", titleVi: "Thực vật" },
      { key: "microbes", title: "Small but Mighty", titleVi: "Vi sinh vật" },
      { key: "biodiversity", title: "Too Precious to Lose", titleVi: "Đa dạng sinh học" },
      REVIEW("Ôn tập bài 4"),
    ],
  }],
};
