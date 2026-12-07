import type { ReactNode } from "react";
import type { ListeningKind, ListeningLine, ListeningSpeaker } from "../../../../shared/course/listening.ts";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { BackLineIcon, ForwardLineIcon, PauseIcon, PlayIcon } from "./PlayerIcons";
import { ScriptTimeline } from "./ScriptTimeline";
import type { useScriptPlayer } from "./useScriptPlayer";

// The Listen & answer player, shared by both courses: before the questions are answered it shows the script's title,
// setting and speakers (the words stay hidden); afterwards it shrinks to one row so the transcript has the room.

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";
const primary = `rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-50 ${focusRing}`;
const skipButton = `flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-emerald-800 hover:border-emerald-400 disabled:opacity-40 ${focusRing}`;
const playButton = "flex min-w-32 items-center justify-center gap-2";

/** What the player shows of a script; `title` and `setting` are in the learner's instruction language (`textLang`). */
export type PlayerScript = { kind: ListeningKind; title: string; setting: string; speakers: readonly ListeningSpeaker[]; lines: readonly ListeningLine[] };
export type ScriptPlayerState = ReturnType<typeof useScriptPlayer>;
export type PlayerSpeed = { isSlower: boolean; onSlower: (isSlower: boolean) => void };
export type PlayerProps = {
  script: PlayerScript; weights: readonly number[]; player: ScriptPlayerState; speed: PlayerSpeed; canSpeak: boolean; textLang: string;
  /** Replaces the usual tip under the controls, e.g. to say the browser lacks a voice for the language. */
  hint?: ReactNode;
};
type ControlsProps = Pick<PlayerProps, "player" | "speed" | "canSpeak">;

/** Back a line, play or pause, forward a line, and the slower speed. */
function PlayerControls({ player, speed, canSpeak }: ControlsProps) {
  const { text: { player: text } } = useStudyMessages();
  const { lineIndex, isPlaying, isAtEnd, play, pause, skip } = player;
  return <div className="flex flex-wrap items-center gap-2">
    <button type="button" onClick={() => skip(-1)} disabled={!canSpeak || lineIndex === 0} aria-label={text.backLine} title={text.backLine} className={skipButton}><BackLineIcon /></button>
    {isPlaying
      ? <button type="button" onClick={pause} className={`${primary} ${playButton}`}><PauseIcon /> {text.pause}</button>
      : <button type="button" onClick={play} disabled={!canSpeak} className={`${primary} ${playButton}`}><PlayIcon /> {isAtEnd ? text.playAgain : text.play}</button>}
    <button type="button" onClick={() => skip(1)} disabled={!canSpeak || isAtEnd} aria-label={text.forwardLine} title={text.forwardLine} className={skipButton}><ForwardLineIcon /></button>
    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
      <input type="checkbox" checked={speed.isSlower} onChange={event => speed.onSlower(event.target.checked)} className="h-4 w-4 accent-emerald-600" /> {text.slower}
    </label>
  </div>;
}

/** Plays the script with the words hidden: who is speaking, how far through it is, and a slower speed. */
export function ScriptPlayer({ script, weights, player, speed, canSpeak, textLang, hint }: PlayerProps) {
  const { text: { player: text } } = useStudyMessages();
  const { lineIndex, isPlaying } = player;
  const speaking = isPlaying ? script.lines[lineIndex]?.speaker : undefined;

  return <section aria-labelledby="script-title" className="rounded-2xl border border-gray-200 bg-white p-3 sm:p-4">
    <p className="text-xs font-bold uppercase text-emerald-700">🎧 {text.kinds[script.kind]}</p>
    <h2 id="script-title" lang={textLang} className="text-lg font-black">{script.title}</h2>
    <p lang={textLang} className="mt-1 text-gray-700">{script.setting}</p>
    <ul aria-label={text.speakers} className="mt-2 flex flex-wrap gap-2">{script.speakers.map(speaker =>
      <li key={speaker.name} className={`rounded-full border px-3 py-1 text-sm font-bold transition-colors ${speaking === speaker.name ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 bg-gray-50 text-gray-700"}`}>
        {speaker.voice === "female" ? "👩" : "👨"} {speaker.name}{speaking === speaker.name && <span className="sr-only"> {text.speaking}</span>}
      </li>)}
    </ul>
    <div className="mt-2"><ScriptTimeline lines={script.lines} weights={weights} lineIndex={lineIndex} isPlaying={isPlaying} onSeek={player.seek} /></div>
    <div className="mt-1"><PlayerControls player={player} speed={speed} canSpeak={canSpeak} /></div>
    {hint ?? <p className="mt-2 text-xs text-gray-500">{text.hint}</p>}
  </section>;
}

/** The player once the questions are answered: the bar and one row of controls, so the transcript (which shows who
 *  speaks) has the room. */
export function CompactPlayer({ script, weights, player, speed, canSpeak, textLang }: PlayerProps) {
  return <section aria-labelledby="script-title" className="rounded-2xl border border-gray-200 bg-white px-3 py-2">
    <ScriptTimeline lines={script.lines} weights={weights} lineIndex={player.lineIndex} isPlaying={player.isPlaying} onSeek={player.seek} />
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id="script-title" lang={textLang} className="font-black">{script.title}</h2>
      <PlayerControls player={player} speed={speed} canSpeak={canSpeak} />
    </div>
  </section>;
}
