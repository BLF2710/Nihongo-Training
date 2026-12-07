import { useNavigate } from "react-router-dom";
import type { EnglishStats } from "../../api/statistics";
import { StatTile } from "./StatTile";

const GAME_NAMES: Readonly<Record<string, string>> = { word_match: "🧩 Word Match", word_scramble: "🔤 Word Scramble" };
const gameName = (gameType: string) => GAME_NAMES[gameType] ?? gameType;
const formatDate = (date: string) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
/** Accuracy at or above this reads as good, at or above HALF as getting there. */
const GOOD_ACCURACY = 80;
const HALF_ACCURACY = 50;
const accuracyColour = (accuracy: number) => accuracy >= GOOD_ACCURACY ? "text-emerald-600" : accuracy >= HALF_ACCURACY ? "text-amber-600" : "text-red-500";
const heading = "text-xs font-bold text-gray-400 uppercase";

/** The English arcade's statistics: the totals, each game's, and the latest games played; or, before any game, a way in. */
export function EnglishArcadeStats({ stats }: { stats: EnglishStats | null | undefined }) {
  const navigate = useNavigate();
  if (!stats || stats.totalGames === 0) return <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-12 text-center max-w-lg mx-auto">
    <div aria-hidden="true" className="text-5xl mb-4">🎮</div>
    <h2 className="text-2xl font-black text-gray-900 mb-2">No English Games Played Yet</h2>
    <p className="text-gray-500 text-sm mb-6">Play Word Match or Word Scramble to start tracking your performance here.</p>
    <button onClick={() => navigate("/arcade")} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl transition shadow-md cursor-pointer">🚀 Play English Arcade</button>
  </div>;

  return <>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
      <StatTile icon="🏆" label="Best Score" value={stats.bestScore} valueClass="text-indigo-600" />
      <StatTile icon="🎮" label="Games Played" value={stats.totalGames} valueClass="text-gray-800" />
      <StatTile icon="🎯" label="Avg Accuracy" value={`${stats.avgAccuracy}%`} valueClass="text-emerald-600" />
      <StatTile icon="⭐" label="Total Points" value={stats.totalPoints} valueClass="text-amber-600" />
    </div>

    {stats.byGameType.length > 0 && <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
      {stats.byGameType.map(game => <div key={game.gameType} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">{gameName(game.gameType)}</h3>
          <span className="bg-indigo-100 text-indigo-800 text-sm font-extrabold px-3 py-1 rounded-full">{game.avgAccuracy}% Avg</span>
        </div>
        <dl className="grid grid-cols-3 gap-2 text-center pt-3 border-t border-gray-100 text-sm">
          <div><dt className="text-gray-400 text-xs">Games</dt><dd className="font-bold text-gray-800">{game.gamesPlayed}</dd></div>
          <div><dt className="text-gray-400 text-xs">High Score</dt><dd className="font-bold text-indigo-600">{game.highScore}</dd></div>
          <div><dt className="text-gray-400 text-xs">Total Pts</dt><dd className="font-bold text-amber-600">{game.totalPoints}</dd></div>
        </dl>
      </div>)}
    </div>}

    {stats.recentGames.length > 0 && <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><span aria-hidden="true">📜</span> Recent Games</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-100">
            <th className={`text-left py-3 px-2 ${heading}`}>Game</th>
            <th className={`text-center py-3 px-2 ${heading}`}>Score</th>
            <th className={`text-center py-3 px-2 ${heading}`}>Accuracy</th>
            <th className={`text-center py-3 px-2 ${heading}`}>Difficulty</th>
            <th className={`text-center py-3 px-2 ${heading}`}>Time</th>
            <th className={`text-right py-3 px-2 ${heading}`}>Date</th>
          </tr></thead>
          <tbody>{stats.recentGames.map(game => <tr key={`${game.playedAt}:${game.gameType}`} className="border-b border-gray-50 hover:bg-gray-50 transition">
            <td className="py-3 px-2 font-semibold text-gray-800">{gameName(game.gameType)}</td>
            <td className="py-3 px-2 text-center font-bold text-indigo-600">{game.score}</td>
            <td className="py-3 px-2 text-center"><span className={`font-bold ${accuracyColour(game.accuracy)}`}>{game.accuracy}%</span></td>
            <td className="py-3 px-2 text-center"><span className="text-xs bg-gray-100 text-gray-600 font-bold px-2 py-0.5 rounded-full capitalize">{game.difficulty}</span></td>
            <td className="py-3 px-2 text-center text-gray-600">{game.timeTakenSeconds}s</td>
            <td className="py-3 px-2 text-right text-gray-400 text-xs">{formatDate(game.playedAt)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </div>}

    <div className="mt-8 text-center">
      <button onClick={() => navigate("/arcade")} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3 rounded-xl transition shadow-md cursor-pointer">🎮 Play More Games</button>
    </div>
  </>;
}
