import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { ListeningLine } from "../../../../shared/course/listening.ts";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { fractionBefore, lineAtFraction } from "../../lib/listeningTimeline";

/** `weights` is each line's share of the bar (lib/listeningTimeline.ts and its Japanese counterpart work them out). */
type TimelineProps = { lines: readonly ListeningLine[]; weights: readonly number[]; lineIndex: number; isPlaying: boolean; onSeek: (lineIndex: number) => void };

/** The script's progress bar: a segment per line, filled up to the line being read. Clicking or dragging along it
 *  moves to the line there; as a slider it also takes the arrow keys (a line at a time), Home and End. */
export function ScriptTimeline({ lines, weights, lineIndex, isPlaying, onSeek }: TimelineProps) {
  const { text: { player: text } } = useStudyMessages();
  const track = useRef<HTMLDivElement>(null);
  // While dragging, the bar shows where the drag is; the seek happens when it is let go.
  const [draggedLine, setDraggedLine] = useState<number | null>(null);
  const shownLine = draggedLine ?? lineIndex;
  const isAtEnd = shownLine >= lines.length;
  const current = lines[Math.min(shownLine, lines.length - 1)];

  const lineAtPointer = (event: PointerEvent<HTMLDivElement>) => {
    const box = track.current?.getBoundingClientRect();
    return box && box.width ? lineAtFraction(weights, (event.clientX - box.left) / box.width) : lineIndex;
  };
  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggedLine(lineAtPointer(event));
  };
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (draggedLine === null) return;
    setDraggedLine(null);
    onSeek(lineAtPointer(event));
  };
  const keyMoves: Readonly<Record<string, number>> = { ArrowLeft: lineIndex - 1, ArrowDown: lineIndex - 1, ArrowRight: lineIndex + 1, ArrowUp: lineIndex + 1, Home: 0, End: lines.length };
  const moveByKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = keyMoves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    onSeek(target);
  };

  return <div role="slider" tabIndex={0} aria-label={text.position} aria-valuemin={1} aria-valuemax={lines.length}
    aria-valuenow={Math.min(shownLine + 1, lines.length)}
    aria-valuetext={isAtEnd ? text.end : text.line(shownLine + 1, lines.length, current?.speaker)}
    onKeyDown={moveByKey} onPointerDown={startDrag} onPointerMove={event => { if (draggedLine !== null) setDraggedLine(lineAtPointer(event)); }}
    onPointerUp={endDrag} onPointerCancel={() => setDraggedLine(null)}
    className="group relative cursor-pointer touch-none select-none rounded-full py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600">
    <div ref={track} className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">{weights.map((weight, index) =>
      <span key={index} style={{ flexGrow: weight }} className={`h-full basis-0 transition-colors ${index < shownLine ? "bg-emerald-500"
        : index === shownLine && isPlaying && draggedLine === null ? "animate-pulse bg-emerald-300" : "bg-gray-200 group-hover:bg-gray-300"}`} />)}
    </div>
    <span aria-hidden="true" style={{ left: `${fractionBefore(weights, shownLine) * 100}%` }}
      className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-emerald-700 shadow" />
  </div>;
}
