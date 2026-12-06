// Who lives on each Japanese island and what they do all day, and the creatures about the place (docs/WORLD.md).
// Content only. What those who stay put say is in kana only, so it reads at every level. Rounds go along rows and columns of walkable ground (checked by scripts/verify-town-life.mjs); a stop
// with no time is a corner walked round.
import type { Direction } from "../../lib/errands/movement.ts";
import type { IslandId } from "../../lib/islandMap.ts";
import type { CreatureSpot } from "../../lib/world/creatures.ts";
import { villagerModel } from "../../lib/world/japaneseVillagers.ts";
import type { VillagerId } from "../../lib/world/japaneseVillagers.ts";
import type { Activity, Resident, ResidentTalk, RoutineStop } from "../../lib/world/townLife.ts";

export type IslandLife = { residents: readonly Resident[]; creatures: readonly CreatureSpot[] };

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });
const corner = (x: number, y: number): RoutineStop => stop(x, y, "down", "stand", 0);
const resident = (id: string, villager: VillagerId, round: readonly RoutineStop[], talk?: ResidentTalk): Resident =>
  ({ id, model: villagerModel(villager), round, ...(talk && { talk }) });

/** The walked islands' life; an island not named here has nobody about but its challenger. */
export const ISLAND_LIFE: Readonly<Partial<Record<IslandId, IslandLife>>> = {
  kana: {
    residents: [
      // The shrine keeper sweeps blossom off the road; a student goes from the hiragana school to the katakana school
      // and back, reading on each step; a gardener tends the beds at the bottom; an old man takes the south path;
      // a monk reads by the hiragana school.
      resident("kana-keeper", "shrine-keeper", [stop(11, 7, "down", "sweep", 6), stop(19, 7, "down", "sweep", 6)]),
      resident("kana-student", "student", [stop(6, 5, "up", "read", 6), corner(6, 6), corner(23, 6), stop(23, 5, "up", "read", 6), corner(23, 6), corner(6, 6)]),
      resident("kana-gardener", "gardener", [stop(12, 11, "up", "tend", 8), stop(18, 11, "up", "tend", 8)]),
      resident("kana-elder", "elder", [stop(5, 12, "left", "stand", 4), stop(24, 12, "right", "stand", 4)]),
      resident("kana-monk", "monk", [stop(9, 5, "down", "read", 0)], { name: "The monk", words: "ひらがなは まいにち すこしずつ。", meaning: "Hiragana: a little every day." }),
    ],
    creatures: [
      { kind: "sparrow", at: { x: 16.5, y: 11.5 }, count: 3 },
      { kind: "butterfly", at: { x: 12, y: 4.5 }, count: 2 },
      { kind: "cat", at: { x: 2.5, y: 9.5 }, count: 1 },
    ],
  },
  practice: {
    residents: [
      // A student goes between the speaking and listening halls; a fisher sits by the pond; the keeper sweeps the way
      // in from the east gate; a scholar reads outside the reading house.
      resident("practice-student", "student", [stop(8, 5, "up", "stand", 4), stop(24, 5, "up", "stand", 4)]),
      resident("practice-fisher", "fisher", [stop(11, 10, "up", "fish", 0)], { name: "The fisher", words: "きょうは さかなが いませんね。", meaning: "No fish today, it seems." }),
      resident("practice-keeper", "shrine-keeper", [stop(21, 7, "down", "sweep", 5), stop(21, 9, "down", "sweep", 5)]),
      resident("practice-scholar", "scholar", [stop(19, 8, "down", "read", 0)], { name: "The scholar", words: "よむのは たのしいです。", meaning: "Reading is fun." }),
    ],
    creatures: [
      { kind: "dragonfly", at: { x: 11, y: 9 }, count: 2, range: 1 },
      { kind: "sparrow", at: { x: 16, y: 6.5 }, count: 3 },
      { kind: "butterfly", at: { x: 25.5, y: 9.5 }, count: 2 },
    ],
  },
  games: {
    residents: [
      // A reveller cheers the drum; a shopper goes from stall to stall; a carpenter mends the kana-speed stall; an old
      // man strolls down to the square and back.
      resident("games-reveller", "reveller", [stop(25, 7, "right", "cheer", 0)], { name: "The reveller", words: "おまつりは たのしい！", meaning: "Festivals are fun!" }),
      resident("games-shopper", "shopper", [stop(10, 4, "up", "stand", 3), stop(19, 4, "up", "stand", 3)]),
      resident("games-carpenter", "carpenter", [stop(21, 11, "up", "hammer", 0)], { name: "The carpenter", words: "いま、なおして います。", meaning: "I'm mending it right now." }),
      resident("games-elder", "elder", [stop(3, 6, "left", "stand", 3), corner(11, 6), stop(11, 11, "down", "stand", 4), corner(11, 6)]),
    ],
    creatures: [
      { kind: "sparrow", at: { x: 4, y: 10.5 }, count: 3 },
      { kind: "butterfly", at: { x: 6.5, y: 3.5 }, count: 2 },
      { kind: "cat", at: { x: 2.5, y: 10.5 }, count: 1 },
    ],
  },
  lessons: {
    residents: [
      // Two students go between the school and the grammar hall, reading as they wait; a gardener rakes leaves by the
      // vocabulary hall; a monk sweeps by the pagoda; a fisher sits at the east pond.
      resident("lessons-student", "student", [stop(6, 4, "down", "read", 5), corner(6, 6), corner(23, 6), stop(23, 4, "down", "read", 5), corner(23, 6), corner(6, 6)]),
      resident("lessons-scholar", "scholar", [stop(23, 4, "down", "read", 7), corner(23, 6), corner(6, 6), stop(6, 4, "down", "read", 7), corner(6, 6), corner(23, 6)]),
      resident("lessons-gardener", "gardener", [stop(8, 10, "down", "tend", 6), stop(8, 8, "up", "tend", 6)]),
      resident("lessons-monk", "monk", [stop(18, 4, "down", "sweep", 5), stop(20, 4, "down", "sweep", 5)]),
      resident("lessons-fisher", "fisher", [stop(20, 10, "left", "fish", 0)], { name: "The fisher", words: "こいは きれいですね。", meaning: "The koi are beautiful, aren't they?" }),
    ],
    creatures: [
      { kind: "dragonfly", at: { x: 11.5, y: 10 }, count: 1, range: 1 },
      { kind: "dragonfly", at: { x: 18.5, y: 10 }, count: 1, range: 1 },
      { kind: "crow", at: { x: 24.5, y: 5 }, count: 2 },
      { kind: "cat", at: { x: 26.5, y: 2.5 }, count: 1 },
    ],
  },
  review: {
    residents: [
      // A monk rakes the gravel garden; another reads before the mistake hall; an old woman walks from the tea house to
      // pray at the shrine.
      resident("review-raker", "gardener", [stop(5, 8, "up", "tend", 6), stop(15, 8, "up", "tend", 6)]),
      resident("review-monk", "monk", [stop(11, 4, "down", "read", 0)], { name: "The monk", words: "まちがいは いい せんせいです。", meaning: "Mistakes are good teachers." }),
      resident("review-elder", "elder", [stop(24, 5, "down", "stand", 3), corner(24, 9), corner(18, 9), stop(18, 12, "left", "stand", 4), corner(18, 9), corner(24, 9)]),
    ],
    creatures: [
      { kind: "crow", at: { x: 22, y: 9.5 }, count: 2 },
      { kind: "dragonfly", at: { x: 6.5, y: 10 }, count: 2, range: 1 },
      { kind: "cat", at: { x: 21.5, y: 4.5 }, count: 1 },
    ],
  },
  fuji: {
    residents: [
      // A pilgrim walks up from the stairway to the dojo; the keeper sweeps snow off the west path; a scholar reads by
      // the record hall.
      resident("fuji-pilgrim", "pilgrim", [stop(24, 7, "right", "stand", 3), stop(14, 7, "up", "stand", 3)]),
      resident("fuji-keeper", "shrine-keeper", [stop(3, 6, "down", "sweep", 5), stop(10, 6, "down", "sweep", 5)]),
      resident("fuji-scholar", "scholar", [stop(23, 5, "left", "read", 0)], { name: "The scholar", words: "ここは さむいですね。", meaning: "It's cold up here, isn't it?" }),
    ],
    creatures: [{ kind: "crow", at: { x: 10, y: 10.5 }, count: 2 }],
  },
};
