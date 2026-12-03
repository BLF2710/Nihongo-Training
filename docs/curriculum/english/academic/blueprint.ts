// Academic & Study, the third topic track (opens once C1's units are done). It is about studying in English and
// thinking like a researcher — university life, how science works, research skills and the big ideas of other
// subjects — written for a general reader who studies or reads widely, not for a specialist: the challenge is the
// vocabulary and understanding the text, never knowledge of a subject. The sciences themselves have their own tracks:
// Life Sciences (life/blueprint.ts) and Earth & Space (earth/blueprint.ts).
//
// How a lesson is written (the same as the IT and Business tracks, docs/curriculum/english/it/blueprint.ts):
// - Reading: a university guide, a lecture summary, a popular article, an interview with a researcher, a report or
//   similar a student or curious adult would read, using the lesson's words in context. It is the centre of the lesson.
// - Vocabulary: the words and collocations the reading needs and a learner will use when studying (word families,
//   academic collocations such as "carry out research", "draw a conclusion"), at least ten per lesson.
// - Practice: reading comprehension — main idea, details, inference, the writer's opinion — and words in context.
// - Challenge: the lesson's vocabulary (meaning, collocation, the right word for a gap).
// - Language in use: one or two short notes on academic language (hedging, citing sources, paraphrasing, describing
//   data, cause and effect), not new grammar.
// Four units of five lessons and a review, then a 15-question unit test.
import type { LevelBlueprint } from "../../../../scripts/english-course/source.ts";

const REVIEW = (titleVi: string) => ({ key: "review", title: "Unit Review", titleVi });

export const blueprint: LevelBlueprint = {
  level: "ACADEMIC",
  units: [{
    number: 1, title: "Student Life", titleVi: "Đời sống sinh viên",
    description: "Read about studying in English: starting university, lectures, essays, exams and studying abroad.",
    lessons: [
      { key: "starting-university", title: "A Fresh Start", titleVi: "Bước vào đại học" },
      { key: "lectures", title: "Taking Notes", titleVi: "Nghe giảng và ghi chép" },
      { key: "academic-writing", title: "Making an Argument", titleVi: "Viết luận học thuật" },
      { key: "exams", title: "The Night Before", titleVi: "Ôn thi và thi cử" },
      { key: "studying-abroad", title: "A Degree Abroad", titleVi: "Du học" },
      REVIEW("Ôn tập bài 1"),
    ],
  }, {
    number: 2, title: "How Science Works", titleVi: "Khoa học vận hành thế nào",
    description: "Read about how researchers find things out: questions, experiments, data, checking each other's work and science in the news.",
    lessons: [
      { key: "scientific-method", title: "Asking the Right Question", titleVi: "Phương pháp khoa học" },
      { key: "experiments", title: "Testing, Testing", titleVi: "Thí nghiệm" },
      { key: "data", title: "Numbers Don't Lie?", titleVi: "Dữ liệu và thống kê" },
      { key: "peer-review", title: "Checked by Experts", titleVi: "Bình duyệt và công bố" },
      { key: "science-in-the-news", title: "Too Good to Be True", titleVi: "Khoa học trên báo chí" },
      REVIEW("Ôn tập bài 2"),
    ],
  }, {
    number: 3, title: "Research Skills", titleVi: "Kỹ năng nghiên cứu",
    description: "Read about doing research of your own: finding sources, thinking critically, using other people's words, surveys and sharing results.",
    lessons: [
      { key: "finding-sources", title: "Where to Look", titleVi: "Tìm nguồn tài liệu" },
      { key: "critical-thinking", title: "Think Again", titleVi: "Tư duy phản biện" },
      { key: "citing-sources", title: "In Your Own Words", titleVi: "Trích dẫn và đạo văn" },
      { key: "surveys", title: "Ask the People", titleVi: "Khảo sát và phỏng vấn" },
      { key: "sharing-research", title: "What We Found", titleVi: "Trình bày kết quả nghiên cứu" },
      REVIEW("Ôn tập bài 3"),
    ],
  }, {
    number: 4, title: "Big Ideas", titleVi: "Những ý tưởng lớn",
    description: "Read about the big ideas of other subjects: psychology, economics, language, history and philosophy.",
    lessons: [
      { key: "psychology", title: "Why We Do What We Do", titleVi: "Tâm lý học" },
      { key: "economics", title: "Supply and Demand", titleVi: "Kinh tế học" },
      { key: "linguistics", title: "How Languages Work", titleVi: "Ngôn ngữ học" },
      { key: "history", title: "Learning from the Past", titleVi: "Lịch sử" },
      { key: "philosophy", title: "What Is a Good Life?", titleVi: "Triết học" },
      REVIEW("Ôn tập bài 4"),
    ],
  }],
};
