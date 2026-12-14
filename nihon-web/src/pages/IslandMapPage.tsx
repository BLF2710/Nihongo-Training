import { useVillageShortcuts } from "../lib/village/useVillageShortcuts";
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import { IslandLand, IslandWater, ISLAND_VIEW_BOX } from "../components/islandMap/IslandArt";
import { JapaneseLegendDrawing } from "../components/islandMap/JapaneseLegendArt";
import { JapaneseLegendCard, JAPANESE_LEGEND_CARD_ID } from "../components/islandMap/JapaneseLegendCard";
import { JAPANESE_LEGEND_LABELS, JAPANESE_LEGENDS, LEGEND_DRAWING_SCALE } from "../data/world/japaneseLegends";
import type { JapaneseLegend, JapaneseLegendId } from "../data/world/japaneseLegends";
import { hiddenUntil, japaneseLegendRule, LEGEND_UNLOCK_LABELS } from "../data/world/legendUnlocks";
import { UndiscoveredLegend } from "../components/islandMap/UndiscoveredLegend";
import { STARTING_STANDING, standingOf, UNLOCK_LABELS } from "../lib/rewardUnlocks";
import type { UnlockRule } from "../lib/rewardUnlocks";
import { HomeSummary, IslandPanel, ISLAND_PANEL_ID } from "../components/islandMap/IslandPanel";
import type { HomeStats } from "../components/islandMap/IslandPanel";
import { BridgeReflections, Bridges } from "../components/islandMap/Bridges";
import { CarrierPigeon, LetterPanel } from "../components/islandMap/PigeonLetter";
import { AskSensei, FujiClimb, HarbourFriends, OnsenBadges, TimeChooser } from "../components/islandMap/PlacePanels";
import { FishingBoat, FloatingLantern, SailingBoat, SceneryAbove, SceneryBelow } from "../components/islandMap/Scenery";
import { Sea } from "../components/islandMap/Sea";
import { MapTraveller } from "../components/islandMap/Traveller";
import { WildPathMarkers } from "../components/islandMap/WildPathMarkers";
import { useIslandMapData } from "../components/islandMap/useIslandMapData";
import { useMapTimeOfDay } from "../components/islandMap/useMapTimeOfDay";
import { TIMES_OF_DAY } from "../lib/timeOfDay";
import { parseGrowthMemory, rememberGrowth } from "../lib/islandGrowthMemory";
import { GAME_KINDS, islandGrowth, sessionsOf, spreadStage } from "../lib/islandGrowth";
import type { GrowthFacts } from "../lib/islandGrowth";
import "../components/islandMap/IslandMap.css";
import { IslandLabel, Placed } from "../components/islandMap/MapStage";
import { CrossingSlider } from "../components/worldMap/LanguageCrossing";
import { useArrivalClass, useSetSail } from "../components/worldMap/useLanguageCrossing";
import { islandLayer, MAP_LAYER, stageSize, useElementSize } from "../components/islandMap/stageLayout";
import { COURSE_LEVELS, inLevel, levelOfId, useCourseLevel } from "../lib/courseLevel";
import { useInboxSummary } from "../lib/inbox";
import { backdropCamera, BRIDGED_ISLANDS, bridgeDirections, cameraTransform, climbProgress, homeIsletDirection, courseProgress, islandState, ISLANDS, isBehindHome, isIslandId, layoutFor, nextCourseStep } from "../lib/islandMap";
import type { IslandId, IslandPlacement, MapLayout, Point, Size } from "../lib/islandMap";
import { useEmailReminder } from "../lib/emailReminder";
import { pagodaFinialTop } from "../lib/pagoda";
import { pigeonTour, pigeonWidth } from "../lib/pigeonFlight";
import { smoothOpenPath } from "../lib/svgPath";

const CAMERA_ZOOM = 1.7;
// Where the chosen island comes to rest: left of the side panel on wide screens, above the bottom sheet on phones.
const CAMERA_TARGET_LANDSCAPE = { x: 0.33, y: 0.5 };
const CAMERA_TARGET_PORTRAIT = { x: 0.5, y: 0.27 };
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--vermilion)]";
// The island drawings' view box, which legends are placed in.
const [VIEW_X, VIEW_Y, VIEW_WIDTH, VIEW_HEIGHT] = ISLAND_VIEW_BOX.split(" ").map(Number);

/** The island to open the map on: the one a wild path was left towards (router state `{ island }`), if any. */
function arrivalIsland(state: unknown): IslandId | null {
  if (typeof state !== "object" || state === null || !("island" in state)) return null;
  const { island } = state;
  return typeof island === "string" && isIslandId(island) ? island : null;
}

export default function IslandMapPage() {
  useVillageShortcuts("map");
  const level = useCourseLevel();
  const { units, profile, srs, friends, overview, kanaStatistics } = useIslandMapData();
  const mapTime = useMapTimeOfDay();
  const inbox = useInboxSummary();
  const location = useLocation();
  const [selectedId, setSelectedId] = useState<IslandId | null>(() => arrivalIsland(location.state));
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [legendId, setLegendId] = useState<JapaneseLegendId | null>(null);
  const legendRefs = useRef(new Map<JapaneseLegendId, HTMLButtonElement>());
  const emailReminder = useEmailReminder();
  const pigeonRef = useRef<HTMLButtonElement>(null);
  const seaRef = useRef<HTMLElement>(null);
  const islandRefs = useRef(new Map<IslandId, HTMLButtonElement>());
  const space = useElementSize(seaRef);
  const layout = layoutFor(space.width, space.height);
  const stage = stageSize(space, layout);
  const homeIslets = useMemo(() => [homeIsletDirection(layout)], [layout]);
  const bridgeDirectionsById = useMemo(() => Object.fromEntries(ISLANDS.map(({ id }) => [id, bridgeDirections(layout, id)])) as Record<IslandId, Point[]>, [layout]);
  const isPortrait = space.width < space.height;
  const { bound, sail } = useSetSail("japanese");
  const arrivalClass = useArrivalClass("japanese");

  const progress = useMemo(() => units.status === "ready" ? courseProgress(units.value) : null, [units]);
  const nextStep = useMemo(() => units.status === "ready" ? nextCourseStep(units.value.filter(inLevel(level))) : null, [units, level]);
  const reviewsDue = srs.status === "ready" ? srs.value.dueTotal : null;
  // Legends appear as the learner levels up; a guest, or a learner whose profile didn't load, sees the first ones.
  const standing = profile.status === "ready" ? standingOf(profile.value.level, profile.value.rank, profile.value.started_courses ?? []) : STARTING_STANDING;
  const homeStats: HomeStats | null = profile.status === "ready"
    ? { streak: profile.value.current_streak, level: profile.value.level, levelPercent: Math.round(profile.value.xpProgress.progressPercent), reviewsDue }
    : null;
  const climb = useMemo(() => units.status === "ready" ? climbProgress(units.value, COURSE_LEVELS.map(item => item.id), levelOfId) : null, [units]);
  const friendList = friends.status === "ready" ? friends.value.friends : null;
  // What each landmark counts: levels reached on Fuji, badges by the onsen, friends' boats moored at the harbour, the
  // bell tower's time of day (a new one swings the bell), and the cards due on Review (fallen leaves on its sand).
  const levelsCompleted = climb ? climb.filter(station => station.isReached).length : null;
  const learning = overview.status === "ready" ? overview.value : null;
  const kanaCharacters = kanaStatistics.status === "ready" ? [...kanaStatistics.value.hiragana?.characters ?? [], ...kanaStatistics.value.katakana?.characters ?? []] : null;
  const growthFacts: GrowthFacts = {
    completedLessons: progress?.completedLessons ?? null,
    levelsCompleted,
    listeningSessions: learning ? sessionsOf(learning.practice, ["listening"]) : null,
    speakingSessions: learning ? sessionsOf(learning.practice, ["speaking"]) : null,
    readingSessions: learning ? sessionsOf(learning.practice, ["reading"]) : null,
    gamesPlayed: learning ? sessionsOf(learning.practice, GAME_KINDS) : null,
    cardsLearned: learning?.srs.learned ?? null,
    matureCards: learning?.srs.mature ?? null,
    kanjiMastered: learning?.kanji?.mastered ?? null,
    kanaMastered: kanaCharacters ? kanaCharacters.filter(character => character.status === "mastered").length : null,
  };
  const growthOf = (id: IslandId) => islandGrowth(id, growthFacts);
  // Page strips show each island as grown as the map last saw it (real growth, never the preview).
  const growthMemory = JSON.stringify(Object.fromEntries(ISLANDS.flatMap(({ id }) => {
    const growth = growthOf(id);
    return growth ? [[id, { stage: growth.stage, trackStages: growth.tracks.map(track => track.stage) }]] : [];
  })));
  useEffect(() => { if (growthMemory !== "{}") rememberGrowth(parseGrowthMemory(growthMemory)); }, [growthMemory]);
  // TEMPORARY, development builds only: growth steps being previewed from the panel, by island.
  const [growthPreview, setGrowthPreview] = useState<Partial<Record<IslandId, number>>>({});
  const previewGrowth = (id: IslandId, stage: number | null) => setGrowthPreview(current =>
    Object.fromEntries([...Object.entries(current).filter(([key]) => key !== id), ...(stage === null ? [] : [[id, stage]])]));
  const stageOf = (id: IslandId) => growthPreview[id] ?? growthOf(id)?.stage ?? 0;
  const trackStagesOf = (id: IslandId) => {
    const tracks = growthOf(id)?.tracks ?? [];
    const previewed = growthPreview[id];
    return previewed === undefined ? tracks.map(track => track.stage) : spreadStage(previewed, tracks.map(track => track.maxStage));
  };
  const tallyOf = (id: IslandId) => id === "fuji" ? growthPreview.home ?? levelsCompleted ?? 0
    : id === "onsen" ? (profile.status === "ready" ? profile.value.achievements_count : 0)
    : id === "harbour" ? friendList?.filter(friend => friend.progress?.activeToday).length ?? 0
    : id === "belltower" ? TIMES_OF_DAY.indexOf(mapTime.timeOfDay)
    : id === "review" ? reviewsDue ?? 0 : 0;
  const notes: Record<string, string> = Object.fromEntries([
    ["/srs", reviewsDue ? `${reviewsDue} due` : ""],
    ["/messages", inbox?.direct ? `${inbox.direct} unread` : ""],
    ["/friends", inbox?.friendRequests ? `${inbox.friendRequests} new` : ""],
  ].filter(([, note]) => note));
  const panelExtras: Partial<Record<IslandId, ReactNode>> = {
    home: <HomeSummary stats={homeStats} nextStep={nextStep} />,
    fuji: <FujiClimb stations={units.status === "failed" ? null : climb ?? []} currentLevel={level} />,
    harbour: <HarbourFriends friends={friendList} />,
    teahouse: <AskSensei />,
    onsen: <OnsenBadges profile={profile.status === "ready" ? profile.value : null} />,
    belltower: <TimeChooser setting={mapTime.setting} clockTimeOfDay={mapTime.clockTimeOfDay} onChoose={mapTime.chooseSetting} />,
  };

  // The pigeon carries mail: unread messages, and a letter while the email is unconfirmed until that is put off for this browser session.
  const unconfirmedEmail = profile.status === "ready" && profile.value.email && !profile.value.email_verified_at ? profile.value.email : null;
  // TEMPORARY, development builds only: /map?preview=pigeon shows the pigeon for any account.
  const isPigeonPreview = import.meta.env.DEV && new URLSearchParams(window.location.search).get("preview") === "pigeon";
  const previewEmail = isPigeonPreview && profile.status === "ready" ? profile.value.email ?? "your email address" : null;
  const letterEmail = previewEmail ?? (emailReminder.isDismissed ? null : unconfirmedEmail);
  const openLetter = () => { setSelectedId(null); setLegendId(null); setIsLetterOpen(current => !current); };
  const chooseLegend = (id: JapaneseLegendId) => { setSelectedId(null); setIsLetterOpen(false); setLegendId(current => current === id ? null : id); };
  const unreadMessages = inbox?.direct ?? 0;
  const hasMail = letterEmail !== null || unreadMessages > 0;
  const putLetterOff = () => { emailReminder.dismiss(); setIsLetterOpen(false); islandRefs.current.get("home")?.focus(); };

  const close = useCallback(() => {
    const id = selectedId;
    setSelectedId(null);
    setIsLetterOpen(false);
    setLegendId(null);
    if (id) islandRefs.current.get(id)?.focus();
    else if (legendId) legendRefs.current.get(legendId)?.focus();
    else pigeonRef.current?.focus();
  }, [selectedId, legendId]);
  useEffect(() => {
    if (!selectedId && !isLetterOpen && !legendId) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, isLetterOpen, legendId, close]);

  const isOpen = (id: IslandId) => islandState(id, progress).status === "open";
  // The pigeon tours the open islands; its route (and so its flight) only changes when progress does.
  const openIslands = useMemo(() => ISLANDS.filter(island => islandState(island.id, progress).status === "open").map(island => island.id), [progress]);
  const badgeOf = (id: IslandId) => id === "review" && reviewsDue ? `${reviewsDue} due` : null;
  const bridged = BRIDGED_ISLANDS.map(island => island.id);
  const behindIds = bridged.filter(id => isBehindHome(layout, id));
  const frontIds = bridged.filter(id => !isBehindHome(layout, id));
  const bridgeDirectionsOf = (id: IslandId) => bridgeDirectionsById[id];

  const selected = ISLANDS.find(island => island.id === selectedId) ?? null;
  const legend = JAPANESE_LEGENDS.find(item => item.id === legendId) ?? null;
  // The camera comes to the chosen island, or to the island of the chosen legend.
  const cameraIsland = selected?.id ?? legend?.island ?? null;
  const cameraTarget = isPortrait ? CAMERA_TARGET_PORTRAIT : CAMERA_TARGET_LANDSCAPE;
  const camera = cameraIsland ? cameraTransform(layout.placements[cameraIsland], cameraTarget, CAMERA_ZOOM) : "none";
  const focus = cameraIsland ? layout.placements[cameraIsland] : null;

  return <div className="flex h-dvh flex-col bg-gray-50 text-gray-900"><Navbar />
    <main ref={seaRef} data-time={mapTime.timeOfDay} className="island-map island-sea relative min-h-0 flex-1 overflow-hidden">
      <Sea />
      <SkyCamera focus={focus} target={cameraTarget} stage={stage} space={space}><SceneryBelow /></SkyCamera>
      <MapHud streak={homeStats?.streak ?? null} level={homeStats?.level ?? null} hasProgressError={units.status === "failed"}
        crossingSlider={<CrossingSlider here="japanese" bound={bound} onSail={sail} />} />
      <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${arrivalClass}`} style={{ width: stage.width, height: stage.height }}>
        <div className="island-camera absolute inset-0" style={{ transform: camera }} onClick={event => { if (event.target === event.currentTarget) { setSelectedId(null); setLegendId(null); } }}>
          <MapScenery layout={layout} stage={stage} />
          {ISLANDS.map(island => <Placed key={island.id} layout={layout} place={layout.placements[island.id]} layer={MAP_LAYER.water}><IslandWater id={island.id} /></Placed>)}
          <BridgeReflections layout={layout} />
          <Bridges layout={layout} ids={behindIds} isOpen={isOpen} style={{ zIndex: MAP_LAYER.bridgesBehind }} />
          <Bridges layout={layout} ids={frontIds} isOpen={isOpen} style={{ zIndex: MAP_LAYER.bridgesFront }} />
          <ul aria-label="Islands">
            {ISLANDS.map(island => {
              const isFogged = !isOpen(island.id);
              const layer = islandLayer(layout, island);
              return <Placed key={island.id} as="li" layout={layout} place={layout.placements[island.id]} layer={layer} isInteractive>
                <button type="button" ref={element => { if (element) islandRefs.current.set(island.id, element); else islandRefs.current.delete(island.id); }}
                  onClick={() => { setIsLetterOpen(false); setLegendId(null); setSelectedId(current => current === island.id ? null : island.id); }}
                  aria-label={`${island.name}${isFogged ? " · in fog" : ""}${badgeOf(island.id) ? `, ${badgeOf(island.id)}` : ""}`}
                  aria-expanded={selectedId === island.id} aria-controls={ISLAND_PANEL_ID}
                  className={`group relative block w-full rounded-3xl ${focus}`}>
                  <span className="block transition-[filter] duration-300 group-hover:brightness-105"><IslandLand id={island.id} isFogged={isFogged} bridgeDirections={bridgeDirectionsOf(island.id)} isletDirections={island.id === "home" ? homeIslets : undefined} tally={tallyOf(island.id)} stage={stageOf(island.id)} trackStages={trackStagesOf(island.id)} /></span>
                  {/* The label is drawn in its own top layer; this keeps it clickable as part of the island. */}
                  <span aria-hidden="true" className="absolute inset-x-[20%] top-[92%] h-8" />
                </button>
              </Placed>;
            })}
          </ul>
          <WildPathMarkers layout={layout} />
          <div className="pointer-events-none absolute inset-0" style={{ zIndex: MAP_LAYER.traveller }}><MapTraveller layout={layout} stage={stage} destination={selectedId} /></div>
          <ul aria-label={JAPANESE_LEGEND_LABELS.list}>
            {JAPANESE_LEGENDS.filter(item => isOpen(item.island)).map(item => <Placed key={item.id} as="li" layout={layout} place={layout.placements[item.island]} layer={MAP_LAYER.legends}>
              <div className="relative" style={{ aspectRatio: `${VIEW_WIDTH} / ${VIEW_HEIGHT}` }}>
                <LegendButton legend={item} hiddenUntil={hiddenUntil(japaneseLegendRule(item.id), standing)} isSelected={legendId === item.id} onChoose={() => chooseLegend(item.id)}
                  buttonRef={element => { if (element) legendRefs.current.set(item.id, element); else legendRefs.current.delete(item.id); }} />
              </div>
            </Placed>)}
          </ul>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ zIndex: MAP_LAYER.labels }}>
            {ISLANDS.map(island => <IslandLabel key={island.id} layout={layout} id={island.id} isFogged={!isOpen(island.id)} badge={badgeOf(island.id)} />)}
          </div>
          <PigeonPost ref={pigeonRef} layout={layout} stage={stage} islands={openIslands} lessonsStage={stageOf("lessons")} hasMail={hasMail} isExpanded={isLetterOpen} onOpen={openLetter} />
        </div>
      </div>
      <SkyCamera focus={focus} target={cameraTarget} stage={stage} space={space}><SceneryAbove /></SkyCamera>
      {selected && <IslandPanel island={selected} state={islandState(selected.id, progress)} nextStep={nextStep} growth={growthOf(selected.id)}
        growthPreview={import.meta.env.DEV ? { stage: growthPreview[selected.id] ?? null, onPreview: stage => previewGrowth(selected.id, stage) } : undefined}
        notes={notes} onClose={close}>{panelExtras[selected.id]}</IslandPanel>}
      {legend && <JapaneseLegendCard key={legend.id} legend={legend} onClose={close} />}
      {isLetterOpen && hasMail && <LetterPanel email={letterEmail} unreadMessages={unreadMessages} onLater={putLetterOff} onClose={close} />}
    </main>
  </div>;
}

type LegendButtonProps = {
  legend: JapaneseLegend; hiddenUntil: UnlockRule | null; isSelected: boolean;
  buttonRef: (element: HTMLButtonElement | null) => void; onChoose: () => void;
};

/** A legend drawn on its island (placed in the island drawing's units), with a twinkle to say it can be opened; one not found yet is a puff of mist that
 *  says, on hover or tap, what level brings it. */
function LegendButton({ legend, hiddenUntil, isSelected, buttonRef, onChoose }: LegendButtonProps) {
  const box = {
    left: `${((legend.at.x - VIEW_X) / VIEW_WIDTH) * 100}%`, top: `${((legend.at.y - VIEW_Y) / VIEW_HEIGHT) * 100}%`,
    width: `${((legend.width * LEGEND_DRAWING_SCALE) / VIEW_WIDTH) * 100}%`, height: `${((legend.height * LEGEND_DRAWING_SCALE) / VIEW_HEIGHT) * 100}%`,
  };
  const className = `island-legend group pointer-events-auto absolute block -translate-x-1/2 -translate-y-full rounded-md ${focus}`;
  const label = "pointer-events-none absolute left-1/2 top-full z-10 mt-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md border-2 border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 text-xs font-bold text-[var(--ink)] shadow-sm";
  if (hiddenUntil) {
    const requirement = UNLOCK_LABELS.requirement(hiddenUntil);
    return <button type="button" ref={buttonRef} aria-label={`${LEGEND_UNLOCK_LABELS.hidden}. ${requirement}`} className={className} style={box}>
      <UndiscoveredLegend />
      <span aria-hidden="true" className={`${label} group-hover:block group-focus:block`}>{requirement}</span>
    </button>;
  }
  return <button type="button" ref={buttonRef} onClick={onChoose} aria-expanded={isSelected} aria-controls={JAPANESE_LEGEND_CARD_ID} aria-label={legend.name} className={className} style={box}>
    <JapaneseLegendDrawing legend={legend} />
    <svg aria-hidden="true" viewBox="-6 -6 12 12" className="island-legend-twinkle absolute -top-2.5 left-1/2 w-2.5"><path d="M0,-6 L1.5,-1.5 L6,0 L1.5,1.5 L0,6 L-1.5,1.5 L-6,0 L-1.5,-1.5 Z" fill="var(--gold)" stroke="var(--ink)" strokeWidth="0.8" /></svg>
    <span aria-hidden="true" className={`${label} group-hover:block group-focus-visible:block`}>{legend.name}</span>
  </button>;
}

type MapHudProps = { streak: number | null; level: number | null; hasProgressError: boolean; crossingSlider: ReactNode };

function MapHud({ streak, level, hasProgressError, crossingSlider }: MapHudProps) {
  const chip = "rounded-xl border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 text-sm font-bold text-[var(--ink)] shadow-sm";
  return <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 p-3">
    <div className="pointer-events-auto mr-auto flex flex-wrap items-center gap-2">
      <h1 className={chip}><span aria-hidden="true" lang="ja" className="text-[var(--vermilion)]">島 </span>Island map</h1>
      {streak !== null && <p className={chip}><span aria-hidden="true">🔥 </span>{streak}<span className="sr-only"> day streak</span></p>}
      {level !== null && <p className={chip}>Lv {level}<span className="sr-only">, your level</span></p>}
      {hasProgressError && <p role="status" className={`${chip} font-normal`}>Progress could not be loaded, so every island is open.</p>}
    </div>
    {crossingSlider}
    <Link to="/dashboard" className={`pointer-events-auto ${chip} hover:bg-white ${focus}`}>Classic dashboard</Link>
  </div>;
}

/** The sky (sun, clouds, cranes) covers the whole map area, so it follows the islands' camera in pixels. */
function SkyCamera({ focus, target, stage, space, children }: { focus: IslandPlacement | null; target: Point; stage: Size; space: Size; children: ReactNode }) {
  const stageOffset = { x: (space.width - stage.width) / 2, y: (space.height - stage.height) / 2 };
  const sky = focus ? backdropCamera({ placement: focus, target, zoom: CAMERA_ZOOM, stage, stageOffset }) : null;
  return <div className="island-camera pointer-events-none absolute inset-0" style={{ transform: sky ? `translate(${sky.x}px, ${sky.y}px) scale(${sky.zoom})` : "none" }}>{children}</div>;
}

type PigeonPostProps = { layout: MapLayout; stage: Size; islands: readonly IslandId[]; lessonsStage: number; hasMail: boolean; isExpanded: boolean; onOpen: () => void };

/** The carrier pigeon touring the open islands, in stage pixels; it always flies, carrying mail when there is some.
 *  `lessonsStage` is how far Lessons has grown, which sets the height of the pagoda it lands on. */
const PigeonPost = forwardRef<HTMLButtonElement, PigeonPostProps>(function PigeonPost({ layout, stage, islands, lessonsStage, hasMail, isExpanded, onOpen }, ref) {
  const pixelsPerUnit = stage.height / 100;
  // It perches on the pagoda's finial, which drops as Lessons grows.
  const tour = useMemo(() => pixelsPerUnit > 0 ? pigeonTour({ layout, islands, pixelsPerUnit, perches: { lessons: pagodaFinialTop(lessonsStage) } }) : null,
    [layout, islands, pixelsPerUnit, lessonsStage]);
  if (!tour) return null;
  return <div className="pointer-events-none absolute inset-0" style={{ zIndex: MAP_LAYER.pigeon }}>
    <CarrierPigeon ref={ref} tour={tour} width={pigeonWidth(layout, pixelsPerUnit)} hasMail={hasMail} isExpanded={isExpanded} onOpen={onOpen} />
  </div>;
});

/** Life on the open water where the layout has room: the boat on its lane, a fishing boat, and lanterns at night. */
function MapScenery({ layout, stage }: { layout: MapLayout; stage: Size }) {
  const { boatRoute, fishingBoat, lanterns } = layout.scenery;
  const pixelsPerUnit = stage.height / 100;
  const at = (point: Point) => ({ left: `${(point.x / (layout.aspect * 100)) * 100}%`, top: `${point.y}%` });
  return <div className="pointer-events-none absolute inset-0" style={{ zIndex: MAP_LAYER.boat }}>
    {boatRoute && pixelsPerUnit > 0 && <SailingBoat route={smoothOpenPath(boatRoute.map(point => ({ x: point.x * pixelsPerUnit, y: point.y * pixelsPerUnit })))} />}
    {fishingBoat && <div className="absolute" style={at(fishingBoat)}><FishingBoat /></div>}
    {lanterns.map((point, index) => <div key={`${point.x},${point.y}`} className="absolute" style={{ ...at(point), animationDelay: `${-index * 3}s` }}><FloatingLantern /></div>)}
  </div>;
}
