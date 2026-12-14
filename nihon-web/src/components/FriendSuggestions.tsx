import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiErrorMessage } from "../api/errors";
import { sendFriendRequest } from "../api/friends";
import { fetchFriendSuggestions } from "../api/social";
import type { FriendSuggestion } from "../api/social";
import { friendPrimary } from "../lib/friendStyles";
import PersonAvatar from "./PersonAvatar";
import { useSocialMessages } from "../i18n/social/catalogs";
import type { SocialMessages } from "../i18n/social/en";

function why(suggestion: FriendSuggestion, words: SocialMessages["suggestions"]): string {
  const reasons = [
    suggestion.mutualFriends > 0 ? words.mutual(suggestion.mutualFriends) : "",
    suggestion.sameLevel ? words.sameLevel(suggestion.sameLevel) : "",
  ];
  return reasons.filter(Boolean).join(" · ");
}

/** Learners you might know, for learners who turned suggestions on in Settings. */
export default function FriendSuggestions({ onRequested }: { onRequested: (message: string) => void }) {
  const [data, setData] = useState<{ enabled: boolean; suggestions: FriendSuggestion[] } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const { text } = useSocialMessages();
  const words = text.suggestions;
  const load = useCallback((signal?: AbortSignal) => fetchFriendSuggestions(signal).then(result => { setData(result); setError(""); })
    .catch(failure => { if (!signal?.aborted) setError(apiErrorMessage(failure, words.loadFailed)); }), [words.loadFailed]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);
  const add = async (suggestion: FriendSuggestion) => {
    setBusy(suggestion.username); setError("");
    try {
      await sendFriendRequest(suggestion.username);
      setData(current => current && { ...current, suggestions: current.suggestions.filter(item => item.username !== suggestion.username) });
      onRequested(text.friends.requestSent(suggestion.username));
    } catch (failure) { setError(apiErrorMessage(failure, words.sendFailed)); }
    finally { setBusy(null); }
  };
  if (!data && !error) return null;
  return <section aria-labelledby="suggestions-heading" className="notice-sheet mt-6 p-5 pt-7">
    <h2 id="suggestions-heading" className="text-lg font-bold">{words.title}</h2>
    {data && !data.enabled && <p className="mt-2 text-sm text-gray-600">{words.turnOnBefore}<b>{words.turnOnName}</b>{words.turnOnMiddle}<Link to="/settings/privacy" className="font-bold text-emerald-700 hover:underline">{words.settingsLink}</Link>{words.turnOnAfter}</p>}
    {data?.enabled && (data.suggestions.length === 0
      ? <p className="mt-2 text-sm text-gray-600">{words.none}</p>
      : <ul className="mt-2 divide-y divide-gray-100">{data.suggestions.map(suggestion => <li key={suggestion.username} className="flex flex-wrap items-center gap-3 py-3">
        <PersonAvatar name={suggestion.displayName} username={suggestion.username} avatar={suggestion.avatar} />
        <Link to={`/u/${encodeURIComponent(suggestion.username)}`} className="min-w-0 flex-1 hover:underline"><span className="block truncate font-bold text-gray-900">{suggestion.displayName}</span><span className="block truncate text-sm text-gray-500">@{suggestion.username} · {why(suggestion, words)}</span></Link>
        <button className={friendPrimary} disabled={busy !== null} onClick={() => void add(suggestion)} aria-label={words.addLabel(suggestion.username)}>{busy === suggestion.username ? text.sending : words.addFriend}</button>
      </li>)}</ul>)}
    {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
  </section>;
}
