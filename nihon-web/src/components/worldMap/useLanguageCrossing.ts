// Crossing the sea between the English Isle, the Katakana island and the Japanese islands (lib/world/languageCrossing),
// for the pages: setting sail from a map's slider (its knob slides over, then the voyage page opens), the voyage itself
// (after it, a side's learning language is switched to and its map, or the Katakana island, opens), and the slide of
// the map reached. With "reduce motion" on, nothing slides and the voyage is skipped.
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { arrivalAt, arrivalRoute, forgetArrival, isLanguageSide, rememberCrossing, sailRoute, slidesIn } from "../../lib/world/languageCrossing";
import type { Crossing, Heading, WorldStop } from "../../lib/world/languageCrossing";

/** How long the voyage takes, in milliseconds (the CSS animations last as long). */
export const CROSSING_MS = 2400;
/** How long the slider's knob takes to slide over before the voyage opens (as LanguageCrossing.css has it). */
const KNOB_SLIDE_MS = 350;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const prefersStillness = () => window.matchMedia(REDUCED_MOTION).matches;

/** Runs `then` after `milliseconds`, unless the page has gone by then. */
function useLater(): (then: () => void, milliseconds: number) => void {
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  return useCallback((then, milliseconds) => { timer.current = window.setTimeout(then, milliseconds); }, []);
}

/** Setting sail from `here`: the stop being sailed to (where the slider's knob is going), and how to set out. */
export function useSetSail(here: WorldStop): { bound: WorldStop | null; sail: (to: WorldStop) => void } {
  const navigate = useNavigate();
  const later = useLater();
  const [bound, setBound] = useState<WorldStop | null>(null);
  const sail = useCallback((to: WorldStop) => {
    if (to === here || bound) return;
    const open = () => navigate(sailRoute(here, to));
    if (prefersStillness()) { open(); return; }
    setBound(to);
    later(open, KNOB_SLIDE_MS);
  }, [here, bound, navigate, later]);
  return { bound, sail };
}

/** Plays `voyage` (keep it the same object while it sails), then arrives: switches to the learning language of the
 *  side reached (the Katakana island keeps the learner's) and opens its map or its dock, remembering the crossing so
 *  a map slides in. */
export function useVoyage(voyage: Crossing): void {
  const { setLanguage } = useLanguage();
  const navigate = useNavigate();
  useEffect(() => {
    const arrive = () => {
      if (slidesIn(voyage)) rememberCrossing(sessionStorage, voyage);
      if (isLanguageSide(voyage.to)) setLanguage(voyage.to);
      navigate(arrivalRoute(voyage), { replace: true });
    };
    if (prefersStillness()) { arrive(); return; }
    const timer = window.setTimeout(arrive, CROSSING_MS);
    return () => window.clearTimeout(timer);
  }, [voyage, setLanguage, navigate]);
}

/** The class that slides a map in from the sea it was just reached across, if it was (read once, on arriving). */
export function useArrivalClass(stop: WorldStop): string {
  const [heading] = useState<Heading | null>(() => arrivalAt(sessionStorage, stop));
  useEffect(() => forgetArrival(sessionStorage), []);
  return heading ? `world-arrive world-arrive-${heading}` : "";
}
