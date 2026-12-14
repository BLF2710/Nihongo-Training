import { z } from "zod";
import api from "./axios";
import { maybe, numeric, parseResponse } from "./responses";

const visibilitySchema = z.enum(["private", "friends", "public"]);
const friendRequestsSchema = z.enum(["everyone", "nobody"]);
const profileSchema = z.object({
  username: z.string(), display_name: z.string(), email: maybe(z.string()), email_verified_at: z.string().nullish(), bio: z.string(),
  /** The uploaded picture's address on the API (see lib/avatar.ts), or null. */
  avatar: z.string().nullable(),
  learning_language: z.string(), native_language: z.string().nullish(), learning_goal: z.string().nullable(), daily_goal: numeric,
  profile_visibility: visibilitySchema, friend_requests: maybe(friendRequestsSchema),
  xp: numeric, level: numeric, rank: z.string(), lessons_completed: numeric,
  /** Days in a row with learning work, counting today or yesterday; 0 once a day is missed. */
  current_streak: numeric, longest_streak: maybe(numeric), active_today: maybe(z.boolean()), time_zone: maybe(z.string()),
  achievements_count: numeric,
  /** The courses ("japanese", "english") the learner has finished a lesson in. */
  started_courses: maybe(z.array(z.string())),
  achievements: z.array(z.object({ id: z.string(), title: z.string(), description: z.string(), icon: maybe(z.string()), earned_at: maybe(z.string()) })),
  xpProgress: z.object({ currentLevelXp: numeric, nextLevelXp: numeric, progressXp: numeric, progressPercent: numeric }),
  /** How this account can sign in. */
  sign_in: maybe(z.object({ password: z.boolean(), google: z.object({ email: z.string() }).nullable() })),
});
export type Profile = z.infer<typeof profileSchema>;
export type ProfileUpdate = {
  displayName: string; bio: string; learningLanguage: string; learningGoal: string;
  dailyGoal: number; profileVisibility: Profile["profile_visibility"]; nativeLanguage: string; friendRequests: "everyone" | "nobody";
};

export async function fetchProfile(signal?: AbortSignal) {
  return parseResponse(profileSchema, (await api.get<unknown>("/profile/me", { signal })).data, "/profile/me");
}

export async function updateProfile(update: ProfileUpdate) {
  return parseResponse(profileSchema, (await api.put<unknown>("/profile/me", update)).data, "/profile/me");
}

/** Saves the browser's IANA time zone, which decides when a learner's day starts for streaks. */
export async function updateTimeZone(timeZone: string) {
  await api.put("/profile/me/time-zone", { timeZone });
}

/** The full update the API expects, from a loaded profile; a settings section overrides only its own fields. */
export function toProfileUpdate(profile: Profile): ProfileUpdate {
  return {
    displayName: profile.display_name, bio: profile.bio, learningLanguage: profile.learning_language,
    learningGoal: profile.learning_goal || "", dailyGoal: Number(profile.daily_goal), profileVisibility: profile.profile_visibility,
    nativeLanguage: profile.native_language || "", friendRequests: profile.friend_requests ?? "everyone",
  };
}

/** Uploads a new profile picture (the server re-encodes it); returns its address. */
export async function uploadAvatar(image: Blob) {
  return (await api.put<{ avatar: string }>("/profile/me/avatar", image, { headers: { "Content-Type": image.type || "image/webp" } })).data;
}

export async function removeAvatar() {
  return (await api.delete<{ avatar: null }>("/profile/me/avatar")).data;
}
