// IT & Technology, the first topic track (opens once C1's units are done). It is about technology as everyone meets
// it — phones, the internet, online safety, AI, working in tech — written for a general reader, not an engineer:
// the challenge is the vocabulary and understanding the text, never technical knowledge.
//
// How a lesson is written:
// - Reading: an article, blog post, interview or similar a curious adult would read (no code, no jargon left
//   unexplained). It uses the lesson's words in context and is the centre of the lesson.
// - Vocabulary: the words and collocations the reading needs and a learner will meet again (word families, phrasal
//   verbs, everyday collocations such as "download an app", "go viral"), at least ten per lesson.
// - Practice: reading comprehension — main idea, details, inference, the writer's opinion — and words in context.
// - Challenge: the lesson's vocabulary (meaning, collocation, the right word for a gap).
// - Language in use: one or two short notes on how to talk about the topic (giving an opinion, describing a trend),
//   not new grammar.
// Four units of five lessons and a review, then a 15-question unit test.
import type { LevelBlueprint } from "../../../../scripts/english-course/source.ts";

const REVIEW = (titleVi: string) => ({ key: "review", title: "Unit Review", titleVi });

export const blueprint: LevelBlueprint = {
  level: "IT",
  units: [{
    number: 1, title: "Life Online", titleVi: "Cuộc sống trên mạng",
    description: "Read about the technology of everyday life: smartphones, social media, online shopping, streaming and switching off.",
    lessons: [
      { key: "smartphones", title: "Can't Put It Down", titleVi: "Điện thoại thông minh" },
      { key: "social-media", title: "Likes, Shares and Followers", titleVi: "Mạng xã hội" },
      { key: "online-shopping", title: "Add to Basket", titleVi: "Mua sắm trực tuyến" },
      { key: "streaming", title: "Just One More Episode", titleVi: "Xem phim và nghe nhạc trực tuyến" },
      { key: "digital-detox", title: "Switching Off", titleVi: "Tạm xa thiết bị số" },
      REVIEW("Ôn tập bài 1"),
    ],
  }, {
    number: 2, title: "Staying Safe Online", titleVi: "An toàn trên mạng",
    description: "Read about protecting yourself online: passwords, scams, privacy, fake news and kindness behind the screen.",
    lessons: [
      { key: "passwords", title: "Something Only You Know", titleVi: "Mật khẩu và tài khoản" },
      { key: "scams", title: "Too Good to Be True", titleVi: "Lừa đảo trực tuyến" },
      { key: "privacy", title: "Who Is Watching?", titleVi: "Quyền riêng tư" },
      { key: "fake-news", title: "Don't Believe Everything You Read", titleVi: "Tin giả" },
      { key: "cyberbullying", title: "Behind the Screen", titleVi: "Bắt nạt qua mạng" },
      REVIEW("Ôn tập bài 2"),
    ],
  }, {
    number: 3, title: "Smart Technology", titleVi: "Công nghệ thông minh",
    description: "Read about the technology changing daily life: AI assistants, smart homes, self-driving cars, robots at work and the cloud.",
    lessons: [
      { key: "ai-in-daily-life", title: "The AI in Your Pocket", titleVi: "Trí tuệ nhân tạo trong đời sống" },
      { key: "smart-homes", title: "Lights, Speaker, Action", titleVi: "Nhà thông minh" },
      { key: "self-driving-cars", title: "Look, No Hands", titleVi: "Xe tự lái" },
      { key: "robots-at-work", title: "Will a Robot Take My Job?", titleVi: "Robot và việc làm" },
      { key: "the-cloud", title: "Where Do My Photos Go?", titleVi: "Lưu trữ đám mây" },
      REVIEW("Ôn tập bài 3"),
    ],
  }, {
    number: 4, title: "The Tech World", titleVi: "Thế giới công nghệ",
    description: "Read about the people and businesses behind technology: tech jobs, start-ups, remote work, app reviews and technology's cost to the planet.",
    lessons: [
      { key: "tech-careers", title: "Jobs That Didn't Exist", titleVi: "Nghề nghiệp trong ngành công nghệ" },
      { key: "start-ups", title: "From a Garage to the World", titleVi: "Khởi nghiệp công nghệ" },
      { key: "remote-work", title: "You're on Mute", titleVi: "Làm việc từ xa" },
      { key: "app-reviews", title: "Five Stars, Please", titleVi: "Đánh giá ứng dụng" },
      { key: "e-waste", title: "Where Old Phones Go", titleVi: "Rác thải điện tử" },
      REVIEW("Ôn tập bài 4"),
    ],
  }],
};
