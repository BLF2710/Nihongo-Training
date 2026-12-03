// Business & Work, the second topic track (opens once C1's units are done). It is about work as most people meet it
// — finding a job, writing emails, meetings, working in a team, customers and money — written for a general reader
// who works or will work in an English-speaking setting, not for a business-school student: the challenge is the
// vocabulary and understanding the text, never knowledge of finance or management.
//
// How a lesson is written (the same as the IT track, docs/curriculum/english/it/blueprint.ts):
// - Reading: a job advert, an email, an article, an interview, a case study or similar a working adult would read,
//   using the lesson's words in context. It is the centre of the lesson.
// - Vocabulary: the words and collocations the reading needs and a learner will use at work (word families, phrasal
//   verbs, collocations such as "meet a deadline", "reach an agreement"), at least ten per lesson.
// - Practice: reading comprehension — main idea, details, inference, the writer's opinion — and words in context.
// - Challenge: the lesson's vocabulary (meaning, collocation, the right word for a gap).
// - Language in use: one or two short notes on the language of the situation (polite emails, interrupting in a
//   meeting, softening criticism), not new grammar.
// Four units of five lessons and a review, then a 15-question unit test.
import type { LevelBlueprint } from "../../../../scripts/english-course/source.ts";

const REVIEW = (titleVi: string) => ({ key: "review", title: "Unit Review", titleVi });

export const blueprint: LevelBlueprint = {
  level: "BUSINESS",
  units: [{
    number: 1, title: "Starting Out", titleVi: "Bước vào nghề",
    description: "Read about finding and starting a job: job adverts, CVs, interviews, your first day and how a workplace works.",
    lessons: [
      { key: "job-hunting", title: "The Right Job for You", titleVi: "Tìm việc" },
      { key: "cvs", title: "Your Life on One Page", titleVi: "Viết CV" },
      { key: "interviews", title: "Tell Me About Yourself", titleVi: "Phỏng vấn xin việc" },
      { key: "first-day", title: "The New Starter", titleVi: "Ngày đầu đi làm" },
      { key: "workplace-culture", title: "How Things Are Done Here", titleVi: "Văn hoá nơi làm việc" },
      REVIEW("Ôn tập bài 1"),
    ],
  }, {
    number: 2, title: "Communicating at Work", titleVi: "Giao tiếp nơi công sở",
    description: "Read about the everyday communication of work: emails, meetings, phone calls, presentations and meeting new contacts.",
    lessons: [
      { key: "emails", title: "Kind Regards", titleVi: "Viết email công việc" },
      { key: "meetings", title: "Any Other Business?", titleVi: "Họp" },
      { key: "phone-calls", title: "Can I Take a Message?", titleVi: "Gọi điện thoại công việc" },
      { key: "presentations", title: "Next Slide, Please", titleVi: "Thuyết trình" },
      { key: "networking", title: "It's Who You Know", titleVi: "Xây dựng mối quan hệ" },
      REVIEW("Ôn tập bài 2"),
    ],
  }, {
    number: 3, title: "Working Together", titleVi: "Làm việc cùng nhau",
    description: "Read about working with other people: teamwork, deadlines, giving feedback, negotiating and handling disagreement.",
    lessons: [
      { key: "teamwork", title: "Too Many Cooks", titleVi: "Làm việc nhóm" },
      { key: "time-management", title: "Due Tomorrow", titleVi: "Quản lý thời gian" },
      { key: "feedback", title: "Can I Give You Some Feedback?", titleVi: "Góp ý và nhận xét" },
      { key: "negotiation", title: "Meet Me Halfway", titleVi: "Đàm phán" },
      { key: "conflict", title: "Agree to Disagree", titleVi: "Giải quyết bất đồng" },
      REVIEW("Ôn tập bài 3"),
    ],
  }, {
    number: 4, title: "The Business World", titleVi: "Thế giới kinh doanh",
    description: "Read about how businesses work: marketing, customer service, money, doing business across cultures and responsible business.",
    lessons: [
      { key: "marketing", title: "Selling a Story", titleVi: "Tiếp thị" },
      { key: "customer-service", title: "The Customer Is Always Right?", titleVi: "Chăm sóc khách hàng" },
      { key: "money-matters", title: "Counting the Cost", titleVi: "Chuyện tiền bạc trong công việc" },
      { key: "working-across-cultures", title: "Business Across Borders", titleVi: "Làm việc đa văn hoá" },
      { key: "responsible-business", title: "Doing Well by Doing Good", titleVi: "Kinh doanh có trách nhiệm" },
      REVIEW("Ôn tập bài 4"),
    ],
  }],
};
