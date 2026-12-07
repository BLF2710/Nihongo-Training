import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ModeStats, StatisticsResponse } from "../../api/statistics";
import { countByStatus, stepCharacter, withStatus } from "../../lib/kanaStatistics";
import type { StatusFilter } from "../../lib/kanaStatistics";
import type { CharacterStat, KanaScript } from "../../lib/kanaReview";
import { CharacterDetailDialog } from "./CharacterDetailDialog";
import { StatTile } from "./StatTile";

const NO_CHARACTERS: readonly CharacterStat[] = [];

/** How each script's card looks: its sample character, how many characters it has, and its colours. */
const SCRIPTS: Record<KanaScript, { title: string; sample: string; size: string; accent: string; chip: string; selected: string }> = {
  hiragana: { title: "Hiragana", sample: "あ", size: "46 Base + Variations", accent: "text-emerald-600", chip: "bg-emerald-100 text-emerald-800", selected: "border-emerald-500 ring-emerald-100" },
  katakana: { title: "Katakana", sample: "ア", size: "71 Characters", accent: "text-indigo-600", chip: "bg-indigo-100 text-indigo-800", selected: "border-indigo-500 ring-indigo-100" },
};

const FILTERS: readonly { filter: StatusFilter; label: string; chosen: string; idle: string }[] = [
  { filter: "all", label: "All", chosen: "bg-gray-900 text-white", idle: "bg-gray-100 text-gray-600 hover:bg-gray-200" },
  { filter: "mastered", label: "🟢 Mastered", chosen: "bg-emerald-600 text-white", idle: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
  { filter: "learning", label: "🟡 Learning", chosen: "bg-amber-500 text-white", idle: "bg-amber-50 text-amber-700 hover:bg-amber-100" },
  { filter: "untested", label: "⚪ Untested", chosen: "bg-gray-500 text-white", idle: "bg-gray-100 text-gray-600 hover:bg-gray-200" },
];

const TILE_LOOK: Record<CharacterStat["status"], string> = {
  mastered: "border-emerald-300 bg-emerald-50/50 hover:bg-emerald-100/70 text-emerald-950",
  learning: "border-amber-300 bg-amber-50/50 hover:bg-amber-100/70 text-amber-950",
  untested: "border-gray-200 bg-gray-50/50 hover:bg-gray-100/70 text-gray-800",
};

/** The kana quizzes' statistics: the totals, a card for each script (choosing which one the grid shows), and every
 *  character of that script by how well it is known, each opening its own record. */
export function KanaMasteryPanel({ stats, initialScript }: { stats: StatisticsResponse; initialScript: KanaScript }) {
  const navigate = useNavigate();
  const [script, setScript] = useState(initialScript);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [selected, setSelected] = useState<CharacterStat | null>(null);
  const characters = stats[script]?.characters ?? NO_CHARACTERS;
  const counts = countByStatus(characters);
  const shown = withStatus(characters, filter);
  const close = useCallback(() => setSelected(null), []);
  const step = useCallback((direction: "previous" | "next") => setSelected(current => current && stepCharacter(characters, current, direction)), [characters]);

  return <>
    <h2 className="mb-4 text-2xl font-black text-gray-900">Kana quizzes</h2>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
      <StatTile icon="🎯" label="Overall Accuracy" value={`${stats.accuracy}%`} valueClass="text-blue-600" />
      <StatTile icon="📝" label="Total Answered" value={stats.totalAnswers} valueClass="text-gray-800" />
      <StatTile icon="✅" label="Total Correct" value={stats.totalCorrect} valueClass="text-emerald-600" />
      <StatTile icon="❌" label="Total Wrong" value={stats.totalWrong} valueClass="text-red-500" />
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
      {(["hiragana", "katakana"] as const).map(id => <ScriptCard key={id} script={id} mode={stats[id]} isChosen={id === script} onChoose={() => setScript(id)} />)}
    </div>

    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{SCRIPTS[script].sample} {SCRIPTS[script].title} Character Mastery</h2>
          <p className="text-sm text-gray-500 mt-0.5">Click any character card to view detailed percentage, accuracy, and practice options.</p>
          <button onClick={() => navigate(`/review/${script}`)} className="mt-3 px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600">
            Review {SCRIPTS[script].title}
          </button>
        </div>
        <div role="group" aria-label="Show characters" className="flex flex-wrap gap-2 text-xs font-semibold">
          {FILTERS.map(item => <button key={item.filter} aria-pressed={filter === item.filter} onClick={() => setFilter(item.filter)}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${filter === item.filter ? item.chosen : item.idle}`}>
            {item.label} ({item.filter === "all" ? characters.length : counts[item.filter]})
          </button>)}
        </div>
      </div>

      {shown.length === 0
        ? <div className="py-16 text-center text-gray-400 font-medium">No characters found matching this filter.</div>
        : <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-3 pt-6">
          {shown.map(character => <button key={character.id} onClick={() => setSelected(character)} title={`Click to view details for ${character.kana} (${character.romaji})`}
            className={`border rounded-xl p-2.5 text-center flex flex-col items-center justify-between transition-all hover:scale-105 hover:shadow-md cursor-pointer shadow-xs ${TILE_LOOK[character.status]}`}>
            <span lang="ja" className="text-2xl font-bold mb-0.5">{character.kana}</span>
            <span className="text-xs text-gray-500 font-mono font-medium">{character.romaji}</span>
            <span className="mt-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full w-full">
              {character.total === 0 ? <span className="text-gray-400">Untested</span>
                : <span className={character.status === "mastered" ? "text-emerald-700" : "text-amber-700"}>{character.accuracy}%</span>}
            </span>
          </button>)}
        </div>}
    </div>

    {selected && <CharacterDetailDialog character={selected} script={script} onClose={close} onStep={step} onPractice={() => navigate(`/practice?type=${script}`)} />}
  </>;
}

type ScriptCardProps = { script: KanaScript; mode: ModeStats | undefined; isChosen: boolean; onChoose: () => void };

/** A script's totals, as a card that shows that script in the grid below when chosen. */
function ScriptCard({ script, mode, isChosen, onChoose }: ScriptCardProps) {
  const look = SCRIPTS[script];
  return <button onClick={onChoose} aria-pressed={isChosen}
    className={`p-6 rounded-2xl border bg-white text-left transition-all cursor-pointer ${isChosen ? `shadow-md ring-2 ${look.selected}` : "border-gray-200 hover:border-gray-300 shadow-sm opacity-90"}`}>
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-3">
        <span lang="ja" className={`text-3xl font-bold ${look.accent}`}>{look.sample}</span>
        <div><h3 className="text-xl font-bold text-gray-900">{look.title}</h3><p className="text-xs text-gray-500">{look.size}</p></div>
      </div>
      <span className={`text-sm font-extrabold px-3 py-1 rounded-full ${look.chip}`}>{mode?.accuracy ?? 0}% Acc</span>
    </div>
    <dl className="grid grid-cols-3 gap-2 text-center pt-3 border-t border-gray-100 text-sm">
      <div><dt className="text-gray-400 text-xs">Practiced</dt><dd className="font-bold text-gray-800">{mode?.totalAnswers ?? 0}</dd></div>
      <div><dt className="text-gray-400 text-xs">Correct</dt><dd className={`font-bold ${look.accent}`}>{mode?.totalCorrect ?? 0}</dd></div>
      <div><dt className="text-gray-400 text-xs">Wrong</dt><dd className="font-bold text-red-500">{mode?.totalWrong ?? 0}</dd></div>
    </dl>
  </button>;
}
