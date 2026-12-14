import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PersonAvatar from "./PersonAvatar";
import { apiErrorMessage } from "../api/errors";
import { fetchLeaderboard } from "../api/friends";
import type { Leaderboard, LeaderboardEntry } from "../api/friends";
import { useRealtime } from "../lib/realtime";
import { useSocialMessages } from "../i18n/social/catalogs";

type Metric = "weeklyXp" | "currentStreak" | "weeklyLessons";
const METRICS: readonly Metric[] = ["weeklyXp", "currentStreak", "weeklyLessons"];
const MEDALS = ["🥇", "🥈", "🥉"];

/** You and your friends, ranked by XP or lessons in the last 7 days, or by current streak. Ties share a place. */
export default function FriendsLeaderboard() {
  const [board, setBoard] = useState<Leaderboard | null>(null);
  const [error, setError] = useState("");
  const [metric, setMetric] = useState<Metric>("weeklyXp");
  const { text } = useSocialMessages();
  const words = text.leaderboard;
  const load = useCallback((signal?: AbortSignal) => fetchLeaderboard(signal)
    .then(data => { setBoard(data); setError(""); })
    .catch(failure => { if (!signal?.aborted) setError(apiErrorMessage(failure, words.loadFailed)); }), [words.loadFailed]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);
  useRealtime(event => { if (event.type === "friends" || event.type === "resync") void load(); });

  const sorted = [...(board?.entries ?? [])].sort((a, b) => b[metric] - a[metric] || Number(b.self) - Number(a.self) || a.displayName.localeCompare(b.displayName));
  const place = (entry: LeaderboardEntry) => sorted.filter(other => other[metric] > entry[metric]).length + 1;
  const friendsShown = sorted.filter(entry => !entry.self).length;

  return <section aria-labelledby="leaderboard-heading" className="notice-sheet mt-6 p-5 pt-7">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h2 id="leaderboard-heading" className="text-lg font-bold">{words.title}</h2><p className="text-sm text-gray-600">{words.intro}</p></div>
      <div role="group" aria-label={words.rankBy} className="flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1">{METRICS.map(item =>
        <button key={item} type="button" aria-pressed={metric === item} onClick={() => setMetric(item)} className={`rounded-lg px-3 py-1.5 text-sm font-bold ${metric === item ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}>{words.metrics[item]}</button>)}</div>
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error} <button className="font-bold underline" onClick={() => void load()}>{text.tryAgain}</button></p>}
    {!board && !error && <p role="status" className="mt-3 text-sm text-gray-600">{words.loading}</p>}
    {board && <>
      <ol className="mt-4 space-y-2" aria-label={words.rankedBy(words.metrics[metric])}>{sorted.map(entry => {
        const rank = place(entry);
        return <li key={entry.username} className={`flex items-center gap-3 rounded-xl p-2 ${entry.self ? "bg-emerald-50 ring-1 ring-emerald-200" : ""}`}>
          <span className="w-8 text-center font-black text-gray-700" aria-label={words.place(rank)}>{entry[metric] > 0 && MEDALS[rank - 1] ? <span aria-hidden="true">{MEDALS[rank - 1]}</span> : rank}</span>
          <PersonAvatar name={entry.displayName} username={entry.username} avatar={entry.avatar} />
          <Link to={`/u/${encodeURIComponent(entry.username)}`} className="min-w-0 flex-1 hover:underline"><span className="block truncate font-bold text-gray-900">{entry.displayName}{entry.self && <span className="font-normal text-gray-600">{words.you}</span>}</span><span className="block truncate text-sm text-gray-600">@{entry.username}{entry.activeToday && words.studiedToday}</span></Link>
          <span className="whitespace-nowrap font-black tabular-nums text-gray-900">{words.units[metric](entry[metric])}</span>
        </li>;
      })}</ol>
      {friendsShown === 0 && <p className="mt-3 text-sm text-gray-600">{board.hidden ? words.allPrivate : words.addFriends}</p>}
      {friendsShown > 0 && board.hidden > 0 && <p className="mt-3 text-sm text-gray-600">{words.someHidden(board.hidden)}</p>}
      {sorted.find(entry => entry.self) && friendsShown > 0 && <p className="mt-1 text-xs text-gray-500">{words.privateNoteBefore}<Link to="/settings/privacy" className="font-semibold text-emerald-700 hover:underline">{words.settingsLink}</Link>{words.privateNoteAfter}</p>}
    </>}
  </section>;
}
