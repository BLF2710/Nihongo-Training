import type { Mood } from "../../lib/cast";
import { Face, Shoulders } from "./portraitParts";
import { COLOUR, INK, ink, thin } from "./portraitStyle";

// The English isle's townsfolk, drawn as portraitStyle describes so they sit beside the Japanese cast: the same ink and
// paper, in the colours of a medieval town (steel, woad, heather, forest green, russet).
const TOWN = {
  steel: "#a9b1b9", woad: "#2f4f8a", heather: "#5b3f7a", silver: "#dcd8d0", forest: "#4f7a4a", hood: "#3f6a3c",
  chestnut: "#8a5a32", russet: "#b5532c", tunic: "#9b5a35", slate: "#3d4658", cowl: "#2f3747",
};

/** Sir Edmund, the castle knight: a helmet with a red plume, and the castle's cross on his tabard. */
export function Knight({ mood }: { mood: Mood }) {
  return <>
    <Shoulders fill={TOWN.steel} top={12} />
    <path d="M-9,34 Q-9,17 0,15 Q9,17 9,34 Z" fill={TOWN.woad} {...thin} />
    <path d="M0,19 v12 M-4,23 h8" stroke={COLOUR.gold} strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="-15" cy="17" rx="6" ry="4" fill={TOWN.steel} {...ink} />
    <ellipse cx="15" cy="17" rx="6" ry="4" fill={TOWN.steel} {...ink} />
    <ellipse cx="0" cy="-3" rx="12" ry="13" fill={COLOUR.skin} {...ink} />
    <path d="M0,-21 Q2,-31 10,-30 Q6,-25 4,-21 Z" fill={COLOUR.vermilion} {...thin} />
    <path d="M-14,1 Q-15,-21 0,-21 Q15,-21 14,1 L11,1 Q11,-11 0,-11 Q-11,-11 -11,1 Z" fill={TOWN.steel} {...ink} />
    <path d="M-1.3,-11 h2.6 v7 l-1.3,1.4 l-1.3,-1.4 Z" fill={TOWN.steel} {...thin} />
    <Face y={-3} spread={5.5} mood={mood} mouthDrop={9} />
    <path d="M-5,4.2 q2.5,-1.8 5,0 q2.5,-1.8 5,0" stroke={COLOUR.bark} strokeWidth="1.4" strokeLinecap="round" fill="none" />
  </>;
}

/** Morwen, the wise woman: silver hair under a tall heather-coloured hat with a star on it. */
export function Mage({ mood }: { mood: Mood }) {
  return <>
    <Shoulders fill={TOWN.heather} top={12} />
    <path d="M-14,-4 Q-17,12 -10,19 Q-11,6 -9,-2 Z M14,-4 Q17,12 10,19 Q11,6 9,-2 Z" fill={TOWN.silver} {...thin} />
    <ellipse cx="0" cy="-1" rx="11" ry="12" fill={COLOUR.skin} {...ink} />
    <path d="M-10.5,-6 Q-6,-11 0,-10 Q6,-11 10.5,-6 Q5,-8 0,-7.5 Q-5,-8 -10.5,-6 Z" fill={TOWN.silver} {...thin} />
    <path d="M-11,-12 Q-4,-22 5,-31 Q6,-22 11,-12 Z" fill={TOWN.heather} {...ink} />
    <path d="M2,-23 l0.9,1.9 l2.1,0.3 l-1.5,1.5 l0.4,2.1 l-1.9,-1 l-1.9,1 l0.4,-2.1 l-1.5,-1.5 l2.1,-0.3 Z" fill={COLOUR.gold} />
    <ellipse cx="0" cy="-11" rx="19" ry="3.6" fill={TOWN.heather} {...ink} />
    <circle cx="0" cy="18" r="2.4" fill={COLOUR.gold} {...thin} />
    <Face y={-1} spread={5} mood={mood} mouthDrop={7} isSerene />
  </>;
}

/** Wren, the minstrel ranger: a forest-green hood with a feather in it, and a lute over the shoulder. */
export function Ranger({ mood }: { mood: Mood }) {
  return <>
    <path d="M13,30 L25,-12" stroke={COLOUR.wood} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M23.4,-12.5 l3.2,0.9 l-1,3.6 l-3.2,-0.9 Z" fill={COLOUR.bark} />
    <Shoulders fill={TOWN.forest} top={12} />
    <path d="M-16,8 Q-19,-20 0,-22 Q19,-20 16,8 Q8,14 0,14 Q-8,14 -16,8 Z" fill={TOWN.hood} {...ink} />
    <path d="M12,-15 Q19,-26 23,-21 Q18,-17 12,-15 Z" fill={COLOUR.vermilion} {...thin} />
    <ellipse cx="0" cy="-1" rx="10.5" ry="11.5" fill={COLOUR.skin} {...ink} />
    <path d="M-10,-5 Q-8,-13 0,-12.5 Q8,-13 10,-5 Q5,-8.5 0,-7.5 Q-5,-8.5 -10,-5 Z" fill={TOWN.chestnut} {...thin} />
    <Face y={-1} spread={4.8} mood={mood} mouthDrop={6.5} />
  </>;
}

/** Bran, the market trader: a russet beard, and an apron over his tunic. */
export function Barbarian({ mood }: { mood: Mood }) {
  return <>
    <Shoulders fill={TOWN.tunic} top={11} />
    <path d="M-9,34 L-8,15 L8,15 L9,34 Z" fill={COLOUR.cream} {...thin} />
    <path d="M-8,15 L-12,12 M8,15 L12,12" {...thin} />
    <ellipse cx="0" cy="-4" rx="13" ry="13" fill={COLOUR.skin} {...ink} />
    <path d="M-13,-6 Q-13,-18 0,-18 Q13,-18 13,-6 Q8,-12 0,-12 Q-8,-12 -13,-6 Z" fill={TOWN.russet} {...thin} />
    <path d="M-13,-2 Q-13,14 0,17 Q13,14 13,-2 Q9,3.5 4,3.5 Q0,2 -4,3.5 Q-9,3.5 -13,-2 Z" fill={TOWN.russet} {...thin} />
    <Face y={-5} spread={5.5} mood={mood} mouthDrop={10} hasBlush={false} />
    <ellipse cx="0" cy="-0.5" rx="2" ry="1.5" fill="#e3a98a" {...thin} strokeWidth="0.7" />
  </>;
}

/** Kit, the messenger: a dark cowl, a satchel strap, and a letter ready to deliver. */
export function RogueHooded({ mood }: { mood: Mood }) {
  return <>
    <Shoulders fill={TOWN.slate} top={12} />
    <path d="M-15,14 L13,34" stroke={COLOUR.wood} strokeWidth="3" strokeLinecap="round" />
    <path d="M7,22 h13 v8.5 h-13 Z" fill={COLOUR.paper} {...thin} />
    <path d="M7,22 l6.5,4.5 l6.5,-4.5" {...thin} fill="none" />
    <path d="M-15,8 Q-18,-18 2,-25 Q17,-18 15,8 Q8,13 0,13 Q-8,13 -15,8 Z" fill={TOWN.cowl} {...ink} />
    <ellipse cx="0" cy="-1" rx="10" ry="11" fill={COLOUR.skin} {...ink} />
    <path d="M-10,-5 Q-6,-14 4,-12 Q9,-11 10,-5 Q4,-9 -2,-7 Q-6,-6 -10,-5 Z" fill={COLOUR.bark} {...thin} />
    <Face y={0} spread={4.6} mood={mood} mouthDrop={6} />
    <path d="M-1,3 q1,0.8 2,0" stroke={INK} strokeWidth="0.8" fill="none" strokeLinecap="round" />
  </>;
}
