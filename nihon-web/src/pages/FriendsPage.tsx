import { GuideNote } from "../components/cast/GuideNote";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import FriendActivityFeed from "../components/FriendActivityFeed";
import FriendChallenges, { ChallengeForm } from "../components/FriendChallenges";
import FriendsLeaderboard from "../components/FriendsLeaderboard";
import FriendSuggestions from "../components/FriendSuggestions";
import InviteCard from "../components/InviteCard";
import PersonAvatar from "../components/PersonAvatar";
import { startDirectConversation } from "../api/communication";
import { apiErrorMessage } from "../api/errors";
import { answerFriendRequest, cancelFriendRequest, fetchFriends, removeFriend, sendFriendRequest } from "../api/friends";
import type { Friend, FriendLists, Person } from "../api/friends";
import { nudgeFriend } from "../api/social";
import { friendButton, friendPrimary } from "../lib/friendStyles";
import { refreshInbox } from "../lib/inbox";
import { useRealtime, useRealtimeStatus } from "../lib/realtime";
import { useUserHandle } from "../lib/userHandle";
import { SocialBoard } from "../components/social/SocialBoard";
import { useSocialLook } from "../lib/socialLook";
import { useSocialMessages } from "../i18n/social/catalogs";

// Without a live connection the lists are reloaded on this interval instead.
const FALLBACK_POLL_MS = 60_000;
const day = (iso: string, dateLocale: string) => new Date(iso).toLocaleDateString(dateLocale, { day: "numeric", month: "short", year: "numeric" });

export default function FriendsPage() {
  const navigate = useNavigate();
  const look = useSocialLook();
  const { text, locale } = useSocialMessages();
  const words = text.friends;
  const dated = (iso: string) => day(iso, text.dateLocale);
  const live = useRealtimeStatus();
  const handle = useUserHandle();
  const [copied, setCopied] = useState(false);
  const copyHandle = () => { if (handle) void navigator.clipboard?.writeText(`@${handle}`).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); }).catch(() => { /* the username stays visible to copy by hand */ }); };
  const [lists, setLists] = useState<FriendLists | null>(null);
  const [error, setError] = useState("");
  const [username, setUsername] = useState("");
  const [notice, setNotice] = useState<{ text: string; tone: "ok" | "error" } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [challengeFor, setChallengeFor] = useState<string | null>(null);

  const load = useCallback((signal?: AbortSignal) => fetchFriends(signal)
    .then(data => { setLists(data); setError(""); })
    .catch(failure => { if (!signal?.aborted) setError(apiErrorMessage(failure, words.loadFailed)); }), [words.loadFailed]);
  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);
  useEffect(() => {
    if (live === "live") return;
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(); }, FALLBACK_POLL_MS);
    return () => window.clearInterval(timer);
  }, [live, load]);
  useRealtime(event => { if (event.type === "friends" || event.type === "resync") void load(); });

  // Runs one change, then reloads the lists; the server also tells this learner's other tabs.
  const run = async (key: string, work: () => Promise<unknown>, done?: string) => {
    setBusy(key); setNotice(null);
    try { await work(); if (done) setNotice({ text: done, tone: "ok" }); await load(); refreshInbox(); }
    catch (failure) { setNotice({ text: apiErrorMessage(failure, text.failed), tone: "error" }); }
    finally { setBusy(null); }
  };
  const add = (event: FormEvent) => {
    event.preventDefault();
    const name = username.trim().replace(/^@/, "");
    if (!name) return;
    void run("add", async () => {
      const result = await sendFriendRequest(name);
      setUsername("");
      const who = result.person?.username ?? name;
      setNotice({ text: result.state === "friends" ? words.nowFriends(who) : words.requestSent(who), tone: "ok" });
    });
  };
  const message = (person: Person) => void run(`message:${person.username}`, async () => navigate(`/messages/${(await startDirectConversation(person.username)).id}`));
  // Friends who studied today aren't nudged; for private profiles that isn't known, so the button stays.
  const canNudge = (friend: Friend) => !friend.progress?.activeToday;
  const endChallengeForm = (done: string) => { setChallengeFor(null); if (done) setNotice({ text: done, tone: "ok" }); };
  const profileLink = (person: Person) => <Link to={`/u/${encodeURIComponent(person.username)}`} className="min-w-0 hover:underline"><span className="block truncate font-bold text-gray-900">{person.displayName}</span><span className="block truncate text-sm text-gray-500">@{person.username}</span></Link>;

  return <div className="min-h-screen bg-gray-50"><Navbar /><main lang={locale} className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-3xl font-black">{words.title}</h1><p className="mt-1 text-gray-600">{words.intro}</p></div>
      <p className="flex items-center gap-2 text-sm text-gray-600"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${live === "live" ? "bg-emerald-600" : "bg-gray-400"}`} />{live === "live" ? words.live : words.polling}</p>
    </div>

    <SocialBoard className="mt-6">
    <form onSubmit={add} className="notice-sheet p-5 pt-7">
      <label htmlFor="friend-username" className="font-bold">{words.addFriend}</label>
      <p className="text-sm text-gray-600">{words.addHint}</p>
      {handle && <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-700">{words.yourUsername} <b className="text-gray-900">@{handle}</b><button type="button" onClick={copyHandle} className="rounded-lg border border-gray-200 px-2 py-0.5 text-xs font-bold text-gray-700 hover:border-emerald-500">{copied ? words.copied : words.copy}</button><span role="status" className="sr-only">{copied ? words.usernameCopied : ""}</span></p>}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <div className="flex flex-1 items-center rounded-xl border border-gray-300 bg-white focus-within:outline-2 focus-within:outline-emerald-600"><span aria-hidden="true" className="pl-3 text-gray-500">@</span><input id="friend-username" value={username} onChange={event => setUsername(event.target.value)} maxLength={31} autoComplete="off" spellCheck={false} placeholder={words.usernamePlaceholder} className="w-full rounded-xl bg-transparent px-2 py-2 outline-none" /></div>
        <button className={friendPrimary} disabled={busy === "add" || !username.trim()}>{busy === "add" ? text.sending : words.sendRequest}</button>
      </div>
    </form>
    {handle && <InviteCard username={handle} />}
    {notice && <p role={notice.tone === "error" ? "alert" : "status"} className={`mt-4 rounded-xl p-3 text-sm ${notice.tone === "error" ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>{notice.text}</p>}
    {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error} <button className="font-bold underline" onClick={() => void load()}>{text.tryAgain}</button></p>}
    {!lists && !error && <p role="status" className="board-label mt-6">{words.loading}</p>}

    {lists && <>
      {lists.incoming.length > 0 && <section aria-labelledby="incoming-heading" className="mt-6 notice-sheet p-5 pt-7 ring-2 ring-emerald-300">
        <h2 id="incoming-heading" className="text-lg font-bold">{words.requests} <span className="ml-1 rounded-full bg-emerald-600 px-2 py-0.5 text-xs text-white">{lists.incoming.length}</span></h2>
        <ul className="mt-3 divide-y divide-gray-100">{lists.incoming.map(request => <li key={request.id} className="flex flex-wrap items-center gap-3 py-3">
          <PersonAvatar name={request.displayName} username={request.username} avatar={request.avatar} />{profileLink(request)}<span className="text-sm text-gray-500">{dated(request.sentAt)}</span>
          <div className="ml-auto flex w-full justify-end gap-2 sm:w-auto">
            <button className={friendPrimary} disabled={!!busy} aria-label={words.acceptFrom(request.username)} onClick={() => void run(`req:${request.id}`, () => answerFriendRequest(request.id, true), words.nowFriends(request.username))}>{text.accept}</button>
            <button className={friendButton} disabled={!!busy} aria-label={words.declineFrom(request.username)} onClick={() => void run(`req:${request.id}`, () => answerFriendRequest(request.id, false), words.declined(request.username))}>{text.decline}</button>
          </div>
        </li>)}</ul>
      </section>}

      <FriendChallenges />
      <FriendsLeaderboard />
      <FriendActivityFeed />

      <section aria-labelledby="friends-heading" className="mt-6 notice-sheet p-5 pt-7">
        <h2 id="friends-heading" className="text-lg font-bold">{words.yourFriends(lists.friends.length)}</h2>
        {lists.friends.length === 0 ? <GuideNote character={look.guide} className="mt-3"><p className="text-gray-600">{text.guides[look.side].noFriends}</p></GuideNote> :
        <ul className="mt-3 divide-y divide-gray-100">{lists.friends.map(friend => <li key={friend.username} className="flex flex-wrap items-center gap-3 py-3">
          <PersonAvatar name={friend.displayName} username={friend.username} avatar={friend.avatar} />
          <div className="min-w-0 flex-1">{profileLink(friend)}<p className="text-sm text-gray-600">{friend.progress
            ? <>{words.level(friend.progress.level)} · {friend.progress.currentStreak > 0 ? words.streak(friend.progress.currentStreak) : words.noStreak}{friend.progress.activeToday && <> · <span className="font-semibold text-emerald-700">{words.studiedToday}</span></>}{friend.progress.friendStreak > 0 && <> · <span aria-hidden="true">🤝</span> {words.together(friend.progress.friendStreak)}</>}{friend.progress.studyingNow && <> · <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />{words.studyingNow}</span></>}</>
            : words.progressPrivate}</p></div>
          {confirmRemove === friend.username
            ? <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto"><span className="text-sm">{words.removeQuestion(friend.username)}</span><button className={friendButton + " text-red-700"} disabled={!!busy} onClick={() => void run(`remove:${friend.username}`, async () => { await removeFriend(friend.username); setConfirmRemove(null); }, words.removed(friend.username))}>{words.remove}</button><button className={friendButton} onClick={() => setConfirmRemove(null)}>{words.keep}</button></div>
            : <div className="flex w-full flex-wrap justify-end gap-2 sm:w-auto">{canNudge(friend) && <button className={friendButton} disabled={!!busy} onClick={() => void run(`nudge:${friend.username}`, () => nudgeFriend(friend.username), words.nudged(friend.username))} aria-label={words.nudgeLabel(friend.username)}>{words.nudge}</button>}<button className={friendButton} disabled={!!busy} onClick={() => setChallengeFor(challengeFor === friend.username ? null : friend.username)} aria-expanded={challengeFor === friend.username} aria-label={words.challengeLabel(friend.username)}>{words.challenge}</button><button className={friendButton} disabled={!!busy} onClick={() => message(friend)} aria-label={words.messageLabel(friend.username)}>{words.message}</button><button className={friendButton} disabled={!!busy} onClick={() => setConfirmRemove(friend.username)} aria-label={words.removeLabel(friend.username)}>{words.remove}</button></div>}
          {challengeFor === friend.username && <ChallengeForm friend={friend} onDone={endChallengeForm} />}
        </li>)}</ul>}
      </section>

      <FriendSuggestions onRequested={text => { setNotice({ text, tone: "ok" }); void load(); }} />

      {lists.outgoing.length > 0 && <section aria-labelledby="outgoing-heading" className="mt-6 notice-sheet p-5 pt-7">
        <h2 id="outgoing-heading" className="text-lg font-bold">{words.sentRequests}</h2>
        <ul className="mt-3 divide-y divide-gray-100">{lists.outgoing.map(request => <li key={request.id} className="flex flex-wrap items-center gap-3 py-3">
          <PersonAvatar name={request.displayName} username={request.username} avatar={request.avatar} />{profileLink(request)}<span className="text-sm text-gray-500">{words.sentOn(dated(request.sentAt))}</span>
          <button className={friendButton + " ml-auto"} disabled={!!busy} aria-label={words.cancelTo(request.username)} onClick={() => void run(`req:${request.id}`, () => cancelFriendRequest(request.id), words.cancelled(request.username))}>{text.cancel}</button>
        </li>)}</ul>
      </section>}
      <p className="board-label mt-6 text-sm">{words.privacyBefore}<Link to="/settings/privacy" className="font-bold text-emerald-700 hover:underline">{words.privacyLink}</Link>{words.privacyAfter}</p>
    </>}
    </SocialBoard>
  </main></div>;
}
