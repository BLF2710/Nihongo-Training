// How the cast's portraits are drawn, in the island map's style: flat washi colours with a sumi ink outline. Each is a
// head-and-shoulders portrait in a 64-unit box centred on the face, so it sits in a round frame.
export const INK = "#2e2a26";
export const ink = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const thin = { ...ink, strokeWidth: 1 };
export const COLOUR = {
  paper: "#fbf5ea", cream: "#e9d6b3", fox: "#e8843c", vermilion: "#c94f35", wood: "#8a6a4a", bark: "#4a3a2c",
  skin: "#f1d0b0", robe: "#4a5560", ochre: "#c98a3a", ai: "#2f5d8a", grey: "#b8b4aa", pigeon: "#a6b0be", neck: "#6d9c86",
  leaf: "#5c8e46", gold: "#d9a93a", blush: "#f08a8a", tanuki: "#a88a6c", tanukiBody: "#8a6f55", fur: "#b9a48a",
  monkeyFace: "#e98a7e", sparrow: "#9a5a3a", sea: "#4c90a3", steam: "#9fdcd2",
};

