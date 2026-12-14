// Where the Back button goes. It always returns to the page the learner came from, like the browser's own back
// button, and never opens a page as a new step: a Back that opened a page could be undone by the next Back, and the
// two would loop (kanji → kanji list → kanji → …). A page's parent is only for when there is no page to return to,
// such as a page opened from a link or in a new tab, and then it takes the current page's place in history.

/** The position in this tab's history that the router keeps (`history.state.idx`); the first page is 0. */
export type HistoryPosition = number | undefined;

export type BackStep = { kind: "history" } | { kind: "parent"; to: string };

/** Back to the previous page when there is one, otherwise up to `parent`. */
export function backStep(position: HistoryPosition, parent: string): BackStep {
  return position !== undefined && position > 0 ? { kind: "history" } : { kind: "parent", to: parent };
}
