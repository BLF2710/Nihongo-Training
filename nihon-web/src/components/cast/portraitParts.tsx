import type { Mood } from "../../lib/cast";
import { COLOUR, INK, ink, thin } from "./portraitStyle";

// The parts every portrait shares: the face that shows the mood, and the shoulders.

type FaceProps = {
  y: number; spread: number; mood: Mood;
  /** Where the mouth sits below the eyes; omitted for a beak or a beard. */
  mouthDrop?: number;
  /** Eyes on a dark mask are drawn light. */
  eyeColour?: string;
  /** Resting eyes closed (serene) rather than open. */
  isSerene?: boolean;
  hasBlush?: boolean;
};

/** Eyes, brows when worried, a mouth and blush: the part that shows the mood. */
export function Face({ y, spread, mood, mouthDrop, eyeColour = INK, isSerene = false, hasBlush = true }: FaceProps) {
  const line = { stroke: eyeColour, strokeWidth: 1.5, strokeLinecap: "round" as const, fill: "none" };
  const eyes = mood === "happy"
    ? <path d={`M${-spread - 2.2},${y + 0.8} q2.2,-2.8 4.4,0 M${spread - 2.2},${y + 0.8} q2.2,-2.8 4.4,0`} {...line} />
    : mood === "calm" && isSerene
      ? <path d={`M${-spread - 2.2},${y} q2.2,1.8 4.4,0 M${spread - 2.2},${y} q2.2,1.8 4.4,0`} {...line} />
      : <><circle cx={-spread} cy={y} r="1.8" fill={eyeColour} /><circle cx={spread} cy={y} r="1.8" fill={eyeColour} /></>;
  const m = mouthDrop === undefined ? null : y + mouthDrop;
  return <g>
    {hasBlush && <><ellipse cx={-spread - 4} cy={y + 4} rx="2.6" ry="1.5" fill={COLOUR.blush} opacity="0.5" /><ellipse cx={spread + 4} cy={y + 4} rx="2.6" ry="1.5" fill={COLOUR.blush} opacity="0.5" /></>}
    {eyes}
    {mood === "worried" && <path d={`M${-spread - 2.6},${y - 4.6} l4.2,1.4 M${spread + 2.6},${y - 4.6} l-4.2,1.4`} {...line} />}
    {m !== null && (mood === "happy" ? <path d={`M-3,${m} q3,3.4 6,0`} {...thin} fill="none" />
      : mood === "calm" ? <path d={`M-2,${m} q2,1.3 4,0`} {...thin} fill="none" />
        : <path d={`M-2.6,${m + 1} q2.6,-2 5.2,0`} {...thin} fill="none" />)}
  </g>;
}

/** Shoulders filling the bottom of the frame, rising to `top`. */
export function Shoulders({ fill, top = 12 }: { fill: string; top?: number }) {
  return <path d={`M-20,34 Q-19,${top + 2} 0,${top} Q19,${top + 2} 20,34 Z`} fill={fill} {...ink} />;
}
