// A place walked in 3D (the English isle's places, and the Katakana island): the traveller walks with the keys or the
// touch pad, goes through a door with E, and talks to a townsperson with E. The page decides what talking to a
// townsperson does (it opens their news) and what else floats over the scene; a resident at their work just says
// their line.
import { useMemo } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { TouchControls } from "../errands/TouchControls";
// The walking hint's look (.village-hint), shared with the Japanese village.
import "../errands/errands.css";
import { IslandScene3D } from "../world3d/IslandScene3D";
import { ResidentSaying } from "../world3d/ResidentSaying";
import { DressedTravellerMaker } from "../world3d/dressedTraveller";
import { englishPlaceMaker } from "../world3d/english/englishModelMaker";
import type { ModelMaker } from "../world3d/models";
import { doorPrompt, villagerMarker, villagerPrompt } from "../world3d/scenePrompts";
import type { ModelIsland } from "../../data/world/modelIsland";
import { TOWNSFOLK } from "../../lib/englishTown/townsfolk";
import type { TownsfolkId } from "../../lib/englishTown/townsfolk";
import { nearbyThing } from "../../lib/village/villageDoors";
import { useActionKey, useWorldWalk } from "../../lib/world/useWorldWalk";
import { talkersOf } from "../../lib/world/townLife";
import { ARRIVED_BY_BOAT } from "../../lib/world/languageCrossing";
import { useArrival } from "../../lib/world/useArrival";
import { useResidentTalk } from "../../lib/world/useResidentTalk";
import { useTravellerLook } from "../../lib/useTravellerLook";
import { useVillageShortcuts } from "../../lib/village/useVillageShortcuts";

const TALK = "Talk";
const NO_ONE: readonly TownsfolkId[] = [];

/** The languages of a place's name in the learner's own language (`localName`), and of what its residents say
 *  (`words`) and what that means (`meaning`). */
type PlaceLanguages = { localName: string; words: string; meaning: string };
/** An English place: residents speak British English, and the learner's own language is Vietnamese. */
/** The English places' own pieces (lamp posts, signs, fences, stalls) built in code, the KayKit models from their files. */
const ENGLISH_PLACE_MAKER = englishPlaceMaker();
const ENGLISH_PLACE_LANGUAGES: PlaceLanguages = { localName: "vi", words: "en-GB", meaning: "vi" };

type EnglishPlaceWalkProps = {
  place: ModelIsland;
  /** Names the scene, so coming back shows it again at once (see IslandScene3D). */
  sceneKey: string;
  /** Where the traveller's spot is remembered, so coming back from a page puts them where they were. */
  rememberKey: string;
  /** Who the traveller is talking to: walking stops while they talk. */
  talkingTo?: TownsfolkId | null;
  onTalk?: (id: TownsfolkId) => void;
  /** Townsfolk with news, marked with a "!". */
  markedIds?: readonly TownsfolkId[];
  litLanterns?: number;
  /** Over the scene's top-left corner (the day's errands, say). */
  corner?: ReactNode;
  /** Over the scene while talking (the townsperson's news). */
  children?: ReactNode;
  /** Makes the place's models and people: the English places' own pieces and the prepared glTF models unless said. */
  maker?: ModelMaker;
  languages?: PlaceLanguages;
  /** A place on the learner's own map, where Tab opens the dashboard and M the map, as in the Japanese village (the
   *  same key comes back). Not the Katakana island, which is on neither side's map. */
  hasMenuKeys?: boolean;
};

export function EnglishPlaceWalk({ place, sceneKey, rememberKey, talkingTo = null, onTalk, markedIds = NO_ONE, litLanterns = 0, corner, children, maker: givenMaker, languages = ENGLISH_PLACE_LANGUAGES, hasMenuKeys = false }: EnglishPlaceWalkProps) {
  const navigate = useNavigate();
  const isWalking = talkingTo === null;
  // Coming in by boat, the traveller steps off at the dock; otherwise they're where they were.
  const arrival = useArrival(from => from === ARRIVED_BY_BOAT ? place.dock ?? null : null);
  const memory = useMemo(() => ({ rememberKey, arrival }), [rememberKey, arrival]);
  const { walker, isHolding, isRunning, press, release, setIsRunning } = useWorldWalk(place.layout, isWalking, memory);
  const talkers = useMemo(() => talkersOf(place.scene.residents ?? []), [place]);
  const people = useMemo(() => [...place.townsfolk, ...talkers], [place, talkers]);
  const nearby = isWalking ? nearbyThing(walker.position, people, place.doors) : null;
  const door = nearby?.kind === "door" ? nearby.door : null;
  const nearbyId = nearby?.kind === "villager" ? nearby.id : null;
  const townspersonId = place.townsfolk.find(({ id }) => id === nearbyId)?.id ?? null;
  const talker = talkers.find(({ id }) => id === nearbyId) ?? null;
  const { saying, toggle } = useResidentTalk(talker);
  const act = useMemo(() => door ? () => navigate(door.href) : townspersonId && onTalk ? () => onTalk(townspersonId) : talker ? toggle : null,
    [door, townspersonId, onTalk, navigate, talker, toggle]);
  useActionKey(act);
  useVillageShortcuts("village", hasMenuKeys && isWalking);
  // The traveller is dressed as the learner chose in the wardrobe; a changed look builds the scene again.
  const look = useTravellerLook();
  const maker = useMemo(() => new DressedTravellerMaker(givenMaker ?? ENGLISH_PLACE_MAKER, place.scene.traveller, look), [givenMaker, place, look]);
  const dressedSceneKey = `${sceneKey}:${JSON.stringify(look)}`;
  const prompt = useMemo(() => {
    if (door) return doorPrompt(door);
    const townsperson = place.townsfolk.find(({ id }) => id === townspersonId);
    if (townsperson) return villagerPrompt(townsperson.tile, TALK, `Talk to ${TOWNSFOLK[townsperson.id].name}`);
    return talker ? villagerPrompt(talker.tile, TALK, `Talk to ${talker.talk.name.toLowerCase()}`) : null;
  }, [door, townspersonId, place, talker]);
  // The one in reach has the prompt over them instead of their mark.
  const markers = useMemo(() => place.townsfolk.filter(({ id }) => markedIds.includes(id) && id !== townspersonId).map(({ id, tile }) => villagerMarker(id, TOWNSFOLK[id].name, tile)),
    [place, markedIds, townspersonId]);
  const canTalk = people.length > 0;

  return <IslandScene3D sceneKey={dressedSceneKey} island={place.scene} maker={maker} litLanterns={litLanterns} position={walker.position} facing={walker.facing}
    isWalking={isHolding && isWalking} isRunning={isRunning} prompt={prompt} onPrompt={() => act?.()} markers={markers}>
    <div className="pointer-events-none absolute inset-x-2 top-2 z-[900] flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
      <div>{corner}</div>
      <p className={`rounded-xl border border-gray-200 bg-white/95 px-3 py-2 text-right shadow-sm ${corner ? "max-sm:hidden" : ""}`}>
        <span className="block text-lg font-black" lang="en-GB">{place.name}</span><span className="text-xs text-gray-600" lang={languages.localName}>{place.localName}</span>
      </p>
    </div>
    <p className="sr-only" aria-live="polite">{door ? `${door.label}. Press E to go.` : townspersonId ? `${TOWNSFOLK[townspersonId].name} is nearby. Press E to talk.`
      : talker ? `${talker.talk.name} is nearby. Press E to talk.` : ""}</p>
    {saying && <ResidentSaying talker={saying} wordsLang={languages.words} meaningLang={languages.meaning} />}
    {isWalking && <>
      <p className="pointer-events-none absolute bottom-3 left-1/2 z-[800] w-max max-w-[calc(100%-1rem)] -translate-x-1/2 village-hint rounded-full px-3 py-1 text-center text-xs font-semibold pointer-coarse:hidden">
        Walk: WASD or arrow keys · Run: hold Shift · Go in{canTalk ? " or talk" : ""}: E{hasMenuKeys && " · Dashboard: Tab · Map: M"}{markedIds.length ? " · A ! means news" : ""}{hasMenuKeys && " · Lanes and gates lead back to the map"}
      </p>
      <TouchControls onPress={press} onRelease={release} onTalk={() => act?.()} canTalk={act !== null}
        talkLabel={townspersonId || talker ? TALK : door?.action ?? "Enter"} isRunning={isRunning} onRunningChange={setIsRunning} />
    </>}
    {children}
  </IslandScene3D>;
}
