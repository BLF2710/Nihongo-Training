/** A legend not found yet: a drifting puff of sea mist with a question mark, where its drawing will appear once the
 *  learner reaches its level. Used on the Japanese islands and the English isle; drawn to fill its legend's box. */
export function UndiscoveredLegend() {
  return <svg aria-hidden="true" viewBox="-12 -16 24 16" preserveAspectRatio="xMidYMax meet" className="legend-mist block h-full w-full overflow-visible">
    <path d="M-9,-1.5 Q-11.5,-1.5 -11,-4.2 Q-11,-7 -7.6,-6.8 Q-7,-11 -2.6,-10.6 Q0,-14 4,-11.4 Q8.4,-12 8.4,-7.6 Q11.6,-7.2 11,-4 Q11,-1.5 8.6,-1.5 Z"
      fill="var(--mist)" stroke="var(--ink)" strokeWidth="0.7" strokeLinejoin="round" opacity="0.92" />
    <path d="M-6.5,-3.4 Q-2,-2.4 2.5,-3.6 M-1.5,-5.6 Q3,-4.8 6.8,-5.8" fill="none" stroke="var(--ink)" strokeWidth="0.45" strokeLinecap="round" opacity="0.35" />
    <text x="0" y="-4.2" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="var(--ink)" opacity="0.75">?</text>
  </svg>;
}
