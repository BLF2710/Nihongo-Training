import { z } from "zod";
import api from "./axios";
import { numeric, parseResponse } from "./responses";

export type FriendshipState = "self" | "friends" | "outgoing" | "incoming" | "none";
const personSchema = z.object({
  username: z.string(), displayName: z.string(),
  /** Profile picture address, when the API includes it. */
  avatar: z.string().nullish(),
});
const friendSchema = personSchema.extend({
  since: z.string(),
  /** Days in a row you both studied, and whether they're studying right now (only if they chose to show it). */
  progress: z.object({ level: numeric, currentStreak: numeric, activeToday: z.boolean(), friendStreak: numeric, studyingNow: z.boolean() }).nullable(),
});
const friendRequestSchema = personSchema.extend({ id: numeric, sentAt: z.string() });
const friendListsSchema = z.object({ friends: z.array(friendSchema), incoming: z.array(friendRequestSchema), outgoing: z.array(friendRequestSchema) });
export type Person = z.infer<typeof personSchema>;
export type Friend = z.infer<typeof friendSchema>;
export type FriendRequest = z.infer<typeof friendRequestSchema>;
export type FriendLists = z.infer<typeof friendListsSchema>;
export type ProfileVisibility = "private" | "friends" | "public";
export type PublicProfile = Person & {
  joinedAt: string; visibility: ProfileVisibility; visible: boolean; canRequest: boolean;
  friendship: { state: FriendshipState; requestId?: number };
  profile?: {
    bio: string; learningLanguage: string | null; nativeLanguage: string | null; learningGoal: string | null;
    xp: number; level: number; rank: string; currentStreak: number; longestStreak: number; activeToday: boolean;
    lessonsCompleted: number; unitsPassed: number; latestUnit: { level: string; number: number; title: string } | null;
    achievements: { id: string; title: string; description: string; earnedAt: string }[]; friends: number;
    /** Days in a row you and this friend both studied; null unless you are friends. */
    friendStreak: number | null;
  };
};
/** What each visibility setting means, as shown in settings and on your own profile. */
export const VISIBILITY_TEXT: Record<ProfileVisibility, string> = {
  private: "Only you can see your progress. Other learners see your name and can send you a friend request.",
  friends: "Your friends can see your progress, bio and achievements.",
  public: "Any signed-in learner can see your progress, bio and achievements.",
};

type Change = { state: FriendshipState; requestId?: number; person?: Person };

export type LeaderboardEntry = Person & { self: boolean; weeklyXp: number; weeklyLessons: number; currentStreak: number; activeToday: boolean };
export type Leaderboard = { period: { from: string; to: string }; entries: LeaderboardEntry[]; hidden: number };
export const fetchLeaderboard = async (signal?: AbortSignal) => (await api.get<Leaderboard>("/friends/leaderboard", { signal })).data;
export const fetchFriends = async (signal?: AbortSignal) => parseResponse(friendListsSchema, (await api.get<unknown>("/friends", { signal })).data, "/friends");
export const sendFriendRequest = async (username: string) => (await api.post<Change>("/friends/requests", { username })).data;
export const answerFriendRequest = async (id: number, accept: boolean) => (await api.put<Change>(`/friends/requests/${id}`, { accept })).data;
export const cancelFriendRequest = async (id: number) => (await api.delete<Change>(`/friends/requests/${id}`)).data;
export const removeFriend = async (username: string) => (await api.delete<Change>(`/friends/${encodeURIComponent(username)}`)).data;
export const fetchPublicProfile = async (username: string, signal?: AbortSignal) =>
  (await api.get<PublicProfile>(`/people/${encodeURIComponent(username)}`, { signal })).data;
