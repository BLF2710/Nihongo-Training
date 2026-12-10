// Checking API responses at the boundary (src/api/responses.ts): numbers sent as text, fields left out or null, and the
// typed error a page shows instead of crashing. Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import { InvalidResponseError, maybe, numeric, parseResponse } from "../src/api/responses.ts";
import { notificationPageSchema } from "../src/api/notificationSchemas.ts";
import { kanjiProgressResponseSchema } from "../src/api/kanjiSchemas.ts";

const unitSchema = z.object({ number: numeric, title: z.string(), assessmentId: maybe(z.string()), lessons: z.array(z.string()) });

test("a number the database sent as text (COUNT, SUM, BIGSERIAL) reads as a number", () => {
  assert.equal(parseResponse(numeric, "42", "/test"), 42);
  assert.equal(parseResponse(numeric, 7, "/test"), 7);
});

test("text that isn't a number is not taken for one", () => {
  assert.throws(() => parseResponse(numeric, "", "/test"), InvalidResponseError);
  assert.throws(() => parseResponse(numeric, "12 cards", "/test"), InvalidResponseError);
});

test("a field left out or sent as null reads as not there", () => {
  const leftOut = parseResponse(unitSchema, { number: 1, title: "Greetings", lessons: [] }, "/units");
  const sentAsNull = parseResponse(unitSchema, { number: 1, title: "Greetings", assessmentId: null, lessons: [] }, "/units");
  assert.equal(leftOut.assessmentId, undefined);
  assert.equal(sentAsNull.assessmentId, undefined);
});

test("an empty response is a typed error naming the endpoint and the missing fields, not a crash later on", () => {
  assert.throws(() => parseResponse(unitSchema, {}, "/units"), (error) =>
    error instanceof InvalidResponseError && error.endpoint === "/units" && error.issues.includes("lessons"));
});

const notification = { id: 1, kind: "level_up", createdAt: "2026-12-07T10:00:00Z", read: false, actor: null, data: { level: 3 } };

test("reads a page of notifications as the server sends it", () => {
  const page = parseResponse(notificationPageSchema, { notifications: [notification], hasMore: false, unread: 1 }, "/notifications");
  assert.equal(page.notifications[0].data.level, 3);
});

test("a notification sent with no data reads as having none, not as broken", () => {
  const page = parseResponse(notificationPageSchema, { notifications: [{ ...notification, data: null }], hasMore: false, unread: 0 }, "/notifications");
  assert.deepEqual(page.notifications[0].data, {});
});

test("an empty notifications response is a typed error, so the bell shows a message instead of crashing", () => {
  assert.throws(() => parseResponse(notificationPageSchema, {}, "/notifications"), InvalidResponseError);
});

// Regression: the dashboard read `progress` without checking it and stopped drawing when it was missing.
test("kanji progress without its list is an InvalidResponseError, not a crash later", () => {
  assert.throws(() => parseResponse(kanjiProgressResponseSchema, {}, "/kanji/progress"), InvalidResponseError);
  const row = { kanjiId: "kanji-65e5", correctCount: "4", wrongCount: 0, total: 4, accuracy: 100, status: "mastered", lastPracticedAt: null };
  assert.equal(parseResponse(kanjiProgressResponseSchema, { progress: [row] }, "/kanji/progress").progress[0].correctCount, 4);
});
