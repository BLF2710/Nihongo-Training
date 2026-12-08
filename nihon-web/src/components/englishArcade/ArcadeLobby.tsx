import type { FormEvent } from "react";
import type { ArcadeLevel } from "../../api/english";
import { useArcadeMessages } from "../../i18n/arcade/catalogs";
import { ARCADE_DURATIONS, ARCADE_GAMES } from "../../lib/englishArcade";
import type { ArcadeDuration, ArcadeGame } from "../../lib/englishArcade";
import { ENGLISH_COURSE_LEVELS, ENGLISH_TRACK_INFO } from "../../lib/courseLevel";
import { toArcadeLevel } from "./arcadeLevels";
import { focusRing } from "../englishStudy/EnglishStudyFrame";

const GAME_ICONS: Readonly<Record<ArcadeGame, string>> = { match: "🧩", scramble: "🔤" };


type LobbyProps = {
  game: ArcadeGame; level: ArcadeLevel; duration: ArcadeDuration; isLoading: boolean; hasLoadFailed: boolean;
  onGameChange: (game: ArcadeGame) => void; onLevelChange: (level: ArcadeLevel) => void;
  onDurationChange: (duration: ArcadeDuration) => void; onStart: () => void;
};

/** Before a game: which game, which words and how long, all on one screen. */
export function ArcadeLobby(props: LobbyProps) {
  const { text } = useArcadeMessages();
  const start = (event: FormEvent) => { event.preventDefault(); props.onStart(); };
  return <form onSubmit={start} className="space-y-3">
    <fieldset>
      <legend className="mb-2 text-xs font-bold uppercase text-gray-600">{text.lobby.chooseGame}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {ARCADE_GAMES.map(game => <GameCard key={game} game={game} isChosen={props.game === game} onChoose={props.onGameChange} />)}
      </div>
    </fieldset>
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <label className="text-xs font-bold uppercase text-gray-600">{text.lobby.wordsFrom}
        <select id="arcade-level" value={props.level} onChange={event => props.onLevelChange(toArcadeLevel(event.target.value))}
          className={`mt-1 block w-full rounded-xl border border-gray-200 bg-white p-2 text-sm font-semibold normal-case text-gray-800 sm:w-72 ${focusRing}`}>
          <option value="all">{text.lobby.wholeCourse}</option>
          {ENGLISH_COURSE_LEVELS.map(({ id, title }) => <option key={id} value={id.toLowerCase()} lang="en">{id}: {title}</option>)}
          {ENGLISH_TRACK_INFO.map(({ id, title }) => <option key={id} value={id.toLowerCase()} lang="en">{title}</option>)}
        </select>
      </label>
      <fieldset>
        <legend className="text-xs font-bold uppercase text-gray-600">{text.lobby.time}</legend>
        <div className="mt-1 flex gap-1 rounded-xl bg-gray-100 p-1">
          {ARCADE_DURATIONS.map(seconds => <label key={seconds} className={`cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-bold has-focus-visible:outline-2 has-focus-visible:outline-emerald-600 ${props.duration === seconds ? "bg-white text-emerald-800 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}>
            <input type="radio" name="arcade-time" value={seconds} checked={props.duration === seconds} onChange={() => props.onDurationChange(seconds)} className="sr-only" />
            {text.lobby.seconds(seconds)}
          </label>)}
        </div>
      </fieldset>
      <button type="submit" disabled={props.isLoading}
        className={`ml-auto rounded-2xl bg-emerald-700 px-8 py-3 text-lg font-black text-white shadow-md transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60 ${focusRing}`}>
        {props.isLoading ? text.lobby.loading : <>▶ {text.lobby.start}</>}
      </button>
    </div>
    {props.hasLoadFailed && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{text.lobby.loadFailed}</p>}
  </form>;
}

function GameCard({ game, isChosen, onChoose }: { game: ArcadeGame; isChosen: boolean; onChoose: (game: ArcadeGame) => void }) {
  const { text } = useArcadeMessages();
  const words = text.games[game];
  return <label className={`flex cursor-pointer gap-4 rounded-2xl border-2 bg-white p-4 shadow-sm transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-600 ${isChosen ? "border-emerald-600 ring-2 ring-emerald-200" : "border-gray-200 hover:border-emerald-300"}`}>
    <input type="radio" name="arcade-game" value={game} checked={isChosen} onChange={() => onChoose(game)} className="sr-only" />
    <span aria-hidden="true" className="text-4xl leading-none">{GAME_ICONS[game]}</span>
    <span className="min-w-0">
      <span className="block text-lg font-black text-gray-900">{words.name}</span>
      <span className="block text-sm text-gray-600">{words.blurb}</span>
      <ul className="mt-2 space-y-0.5 text-xs text-gray-600">
        {words.rules.map(rule => <li key={rule} className="flex gap-1.5"><span aria-hidden="true" className="text-emerald-600">•</span>{rule}</li>)}
      </ul>
    </span>
  </label>;
}
