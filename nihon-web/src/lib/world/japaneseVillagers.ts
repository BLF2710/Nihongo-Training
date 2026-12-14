// The people who live on the Japanese islands, apart from the cast: dressed as the traveller can be, each with the
// tool of their job. Content only (pure, no three.js), so islands can name them and tests can check they exist.
import type { TravellerLook } from "../travellerLook.ts";

export const VILLAGER_TOOLS = ["broom", "book", "basket", "rod", "rake", "mallet", "none"] as const;
export type VillagerTool = typeof VILLAGER_TOOLS[number];

export type Villager = { look: TravellerLook; tool: VillagerTool };

const plain = { clothes: "kimono", accessory: "none", cheeks: "plain" } as const;

export const VILLAGERS = {
  "shrine-keeper": { look: { ...plain, outfit: "vermilion", sash: "white", skin: "light", hair: "silver", hat: "none" }, tool: "broom" },
  monk: { look: { ...plain, outfit: "charcoal", sash: "white", skin: "warm", hair: "black", hat: "none" }, tool: "book" },
  student: { look: { ...plain, outfit: "indigo", sash: "teal", skin: "porcelain", hair: "black", hat: "hachimaki", cheeks: "rosy" }, tool: "book" },
  scholar: { look: { ...plain, outfit: "plum", sash: "gold", skin: "tan", hair: "brown", hat: "none" }, tool: "book" },
  gardener: { look: { ...plain, outfit: "moss", sash: "gold", skin: "warm", hair: "black", hat: "kasa" }, tool: "rake" },
  fisher: { look: { ...plain, outfit: "ochre", sash: "red", skin: "tan", hair: "black", hat: "kasa" }, tool: "rod" },
  carpenter: { look: { ...plain, outfit: "charcoal", sash: "red", skin: "brown", hair: "black", hat: "hachimaki" }, tool: "mallet" },
  shopper: { look: { ...plain, outfit: "plum", sash: "white", skin: "light", hair: "chestnut", hat: "none", cheeks: "rosy" }, tool: "basket" },
  elder: { look: { ...plain, outfit: "moss", sash: "white", skin: "light", hair: "silver", hat: "none" }, tool: "none" },
  reveller: { look: { ...plain, outfit: "vermilion", sash: "gold", skin: "deep", hair: "black", hat: "hachimaki" }, tool: "none" },
  pilgrim: { look: { ...plain, outfit: "indigo", sash: "white", skin: "warm", hair: "brown", hat: "kasa" }, tool: "none" },
} as const satisfies Record<string, Villager>;

export type VillagerId = keyof typeof VILLAGERS;

const PREFIX = "villager:";

/** The model name a villager is drawn by. */
export const villagerModel = (id: VillagerId): string => `${PREFIX}${id}`;

const isVillagerId = (value: string): value is VillagerId => Object.hasOwn(VILLAGERS, value);

/** The villager a model name draws, or null if it isn't a villager's. */
export function villagerOf(model: string): Villager | null {
  if (!model.startsWith(PREFIX)) return null;
  const id = model.slice(PREFIX.length);
  return isVillagerId(id) ? VILLAGERS[id] : null;
}
