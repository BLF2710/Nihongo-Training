import { useEffect, useRef, useState } from "react";
import type { TravellerLook } from "../../lib/travellerLook";
import { TravellerStage } from "../world3d/travellerStage";
import { TravellerFigure } from "./TravellerFigure";

type TravellerPreview3DProps = { look: TravellerLook; isWalking: boolean };

/** The traveller in 3D as they'll walk the islands, wearing `look`. The drawn figure stands in until the model has
 *  loaded, and stays if this browser can't draw 3D. */
export function TravellerPreview3D({ look, isWalking }: TravellerPreview3DProps) {
  const host = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<TravellerStage | null>(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let made: TravellerStage;
    try {
      made = new TravellerStage();
    } catch (error) {
      console.error("The 3D traveller can't be drawn here", error);
      return;
    }
    made.mount(element);
    const sizing = new ResizeObserver(() => made.resize(element.clientWidth, element.clientHeight));
    sizing.observe(element);
    setStage(made);
    return () => { sizing.disconnect(); made.dispose(); setStage(null); setIsShown(false); };
  }, []);

  useEffect(() => {
    if (!stage) return;
    void stage.dress(look).then(() => setIsShown(true), (error: unknown) => console.error("The 3D traveller could not be loaded", error));
  }, [stage, look]);

  useEffect(() => { stage?.setWalking(isWalking); }, [stage, isWalking]);

  return <div className="relative h-full w-full">
    <div ref={host} data-traveller-3d={isShown ? "shown" : "loading"} className={`absolute inset-0 ${isShown ? "" : "invisible"}`} />
    {!isShown && <TravellerFigure look={look} isWalking={isWalking} />}
  </div>;
}
