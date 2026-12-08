import { useEffect, useRef, useState } from "react";
import { fetchMatchPairs, fetchScrambleQuestions, submitGameScore } from "../api/english";
import type { ArcadeLevel, GameScore } from "../api/english";
import { ArcadeLobby } from "../components/englishArcade/ArcadeLobby";
import { toArcadeLevel } from "../components/englishArcade/arcadeLevels";
import { ArcadeCountdown, ArcadeResults } from "../components/englishArcade/ArcadeResults";
import type { ArcadeOutcome } from "../components/englishArcade/ArcadeResults";
import { ArcadeStatusBar } from "../components/englishArcade/ArcadeStatusBar";
import { useWordMatch } from "../components/englishArcade/useWordMatch";
import { useWordScramble } from "../components/englishArcade/useWordScramble";
import { WordMatchBoard } from "../components/englishArcade/WordMatchBoard";
import { WordScrambleBoard } from "../components/englishArcade/WordScrambleBoard";
import { EnglishStudyFrame } from "../components/englishStudy/EnglishStudyFrame";
import { useLanguage } from "../context/LanguageContext";
import { useArcadeMessages } from "../i18n/arcade/catalogs";
import { useEnglishCourseLevel } from "../lib/courseLevel";
import { DEFAULT_DURATION, SCORE_GAME_TYPE } from "../lib/englishArcade";
import type { ArcadeDuration, ArcadeGame } from "../lib/englishArcade";

type ArcadePhase = "lobby" | "loading" | "countdown" | "playing" | "results";

const COUNTDOWN_FROM = 3;
const COUNTDOWN_STEP_MS = 700;

async function recordScore(score: GameScore) {
  try {
    await submitGameScore(score);
  } catch (error) {
    // The game itself is unaffected; only this round's record is missing.
    console.error("The Arcade score could not be saved:", error);
  }
}

/** The English Arcade (/arcade): two quick games with the course's words, Word Match and Word Scramble. */
export default function EnglishArcadePage() {
  const { setLanguage } = useLanguage();
  useEffect(() => { setLanguage("english"); }, [setLanguage]);
  const { text } = useArcadeMessages();
  const currentLevel = useEnglishCourseLevel();

  const [game, setGame] = useState<ArcadeGame>("match");
  // Words come from the course: the learner's current level or track unless they pick another.
  const [level, setLevel] = useState<ArcadeLevel>(() => toArcadeLevel(currentLevel));
  const [duration, setDuration] = useState<ArcadeDuration>(DEFAULT_DURATION);
  const [phase, setPhase] = useState<ArcadePhase>("lobby");
  const [hasLoadFailed, setHasLoadFailed] = useState(false);
  const [countdown, setCountdown] = useState(COUNTDOWN_FROM);
  const sessionId = useRef<string | null>(null);

  const isPlaying = phase === "playing";
  const match = useWordMatch(fetchMatchPairs, isPlaying && game === "match");
  const scramble = useWordScramble(fetchScrambleQuestions, isPlaying && game === "scramble");
  const active = game === "match" ? match : scramble;

  const start = async () => {
    setPhase("loading");
    setHasLoadFailed(false);
    try {
      const isReady = await active.start(level, duration);
      if (!isReady) throw new Error(`No words for ${level}`);
      sessionId.current = crypto.randomUUID();
      setCountdown(COUNTDOWN_FROM);
      setPhase("countdown");
    } catch (error) {
      console.error("The Arcade could not load its words:", error);
      setHasLoadFailed(true);
      setPhase("lobby");
    }
  };

  useEffect(() => {
    if (phase !== "countdown") return;
    const timer = setTimeout(() => countdown > 1 ? setCountdown(countdown - 1) : setPhase("playing"), COUNTDOWN_STEP_MS);
    return () => clearTimeout(timer);
  }, [phase, countdown]);

  // The game ends when its clock runs out (or Word Scramble runs out of words); each game is recorded once.
  const isFinished = phase === "playing" && active.isOver;
  const shownPhase: ArcadePhase = isFinished ? "results" : phase;
  const recordedSession = useRef<string | null>(null);
  const { score, accuracy } = active.result;
  useEffect(() => {
    if (!isFinished || recordedSession.current === sessionId.current) return;
    recordedSession.current = sessionId.current;
    void recordScore({ gameType: SCORE_GAME_TYPE[game], sessionId: sessionId.current, score, accuracy, difficulty: level, timeTakenSeconds: duration });
  }, [isFinished, game, score, accuracy, level, duration]);

  const outcome: ArcadeOutcome = game === "match" ? { game, result: match.result } : { game, result: scramble.result, isOutOfWords: scramble.isOutOfWords };
  const backToLobby = () => setPhase("lobby");

  return <EnglishStudyFrame title="Word Arcade" titleVi="Trò chơi từ vựng" level={currentLevel} intro={text.intro}
    layout={shownPhase === "lobby" || shownPhase === "loading" ? "standard" : "game"}>
    {(shownPhase === "lobby" || shownPhase === "loading") && <ArcadeLobby game={game} level={level} duration={duration} isLoading={shownPhase === "loading"} hasLoadFailed={hasLoadFailed}
      onGameChange={setGame} onLevelChange={setLevel} onDurationChange={setDuration} onStart={() => void start()} />}
    {shownPhase === "countdown" && <ArcadeCountdown value={countdown} />}
    {shownPhase === "playing" && <>
      <ArcadeStatusBar score={active.score} timeLeft={active.timeLeft} duration={duration} onQuit={backToLobby}
        run={game === "match" ? { label: text.status.combo, value: match.combo } : { label: text.status.streak, value: scramble.streak }} />
      {game === "match" && <WordMatchBoard words={match.words} meanings={match.meanings} matched={match.matched} chosenWord={match.chosenWord}
        chosenMeaning={match.chosenMeaning} feedback={match.feedback} roundsCleared={match.roundsCleared}
        onChooseWord={match.chooseWord} onChooseMeaning={match.chooseMeaning} />}
      {game === "scramble" && scramble.current && <WordScrambleBoard word={scramble.current} number={scramble.index + 1} total={scramble.total}
        picked={scramble.picked} feedback={scramble.feedback} isHintShown={scramble.isHintShown}
        onPick={scramble.pick} onTakeBack={scramble.takeBack} onKey={scramble.typeKey} onShowHint={scramble.showHint} onSkip={scramble.skip} />}
    </>}
    {shownPhase === "results" && <ArcadeResults outcome={outcome} onPlayAgain={() => void start()} onChooseGame={backToLobby} />}
  </EnglishStudyFrame>;
}
