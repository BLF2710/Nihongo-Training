import assert from "node:assert/strict";
import { test } from "node:test";
import { backStep } from "../src/lib/navigation/back.ts";

test("Back returns to the previous page when there is one, even on a page with a parent", () => {
  // Vocabulary → a kanji: Back goes to the vocabulary, not to the kanji list (the page's parent).
  assert.deepEqual(backStep(3, "/learn/kanji"), { kind: "history" });
  assert.deepEqual(backStep(1, "/"), { kind: "history" });
});

test("Back goes up to the page's parent only when there is no page to return to", () => {
  assert.deepEqual(backStep(0, "/learn/kanji"), { kind: "parent", to: "/learn/kanji" });
  assert.deepEqual(backStep(undefined, "/profile"), { kind: "parent", to: "/profile" }, "history kept outside the router");
});
