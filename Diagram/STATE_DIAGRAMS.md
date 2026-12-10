# State diagrams to draw

1 diagram in [`state/`](state/). The file lists its source and pattern at the top. Preview it with the PlantUML
extension in VS Code, then redraw in Visual Paradigm (State Machine Diagram). Tick it off as you draw.

1. [ ] **S1 Lesson session:** [`S1-lesson-session.puml`](state/S1-lesson-session.puml): the **State** pattern in
   `nihon-web/src/lib/lessonSession.ts`, shared by the Japanese and English lesson pages. States: Not started → In progress (Vocabulary, Concept, Examples,
   Conversation) → Reviewing (Practice, Final challenge) → Completed, plus Restored for a reload with saved progress.
   Guards: Continue from Practice needs every practice question answered; Check my score needs every challenge
   question answered and a successful save. Goes with sequence diagram 4 (Take a lesson).
