import type { ReactNode } from "react";
import { useIsEnglish } from "../../lib/socialLook";
import { IslandBoard } from "../theme/IslandBoard";

/** The board the social pages' sheets are pinned to; on the English side, plain inked cards (medieval.css). */
export function SocialBoard({ className = "", children }: { className?: string; children: ReactNode }) {
  if (useIsEnglish()) return <div className={`medieval-sheets ${className}`}>{children}</div>;
  return <IslandBoard island="harbour" className={className}>{children}</IslandBoard>;
}
