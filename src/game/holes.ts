export const chapters = [
  "First Light",
  "Orbit Basics",
  "Deep Field",
  "Event Horizon",
];
export const hues = [261, 191, 327, 22];
export type Point = { x: number; y: number };
export type Planet = Point & {
  r: number;
  mass: number;
  hue: number;
  ring: boolean;
};
export type Hole = {
  name: string;
  par: number;
  start: Point;
  goal: Point;
  r: number;
  planets: Planet[];
};
export const holes: Hole[] = [];
function h(
  name: string,
  par: number,
  y: number,
  end: number,
  ...bodies: [number, number, number, number?][]
) {
  const chapter = Math.floor(holes.length / 9);
  holes.push({
    name,
    par,
    start: { x: 74, y },
    goal: { x: 726, y: end },
    r: [32, 28, 24, 20][chapter],
    planets: bodies.map(([x, y, r, strength], i) => ({
      x,
      y,
      r,
      mass: (strength ?? [0, 1, 1.2, 2][chapter]) * r * 110000,
      hue: (hues[chapter] + [0, 54, -38, 120, 185][i] + 360) % 360,
      ring: r >= 52 && (i + chapter) % 2 === 0,
    })),
  });
}
h("Liftoff", 2, 250, 250, [465, 93, 55], [285, 428, 39]);
h("High Line", 2, 350, 132, [300, 136, 69]);
h("Soft Landing", 2, 118, 380, [490, 395, 58], [620, 155, 45]);
h("The Gate", 2, 255, 225, [395, 109, 80], [405, 370, 76]);
h("Sunrise", 2, 410, 89, [242, 210, 69], [539, 274, 55]);
h("Twilight", 2, 142, 340, [305, 310, 73], [495, 166, 64]);
h("Passing Lane", 3, 365, 280, [219, 239, 62], [435, 402, 60], [602, 193, 72]);
h("Eclipse", 3, 162, 165, [364, 274, 97], [360, 73, 61]);
h("Needle Eye", 3, 367, 110, [297, 210, 55], [387, 339, 64], [532, 97, 64]);
h("First Pull", 3, 265, 265, [404, 130, 63]);
h("Blue Shift", 3, 275, 140, [413, 311, 70]);
h("Flyby", 3, 330, 335, [390, 244, 68]);
h("Rising Tide", 3, 388, 115, [503, 129, 67]);
h("Downwell", 3, 110, 352, [335, 257, 60]);
h("Crescent", 4, 255, 243, [395, 245, 84]);
h("Slipstream", 4, 319, 119, [485, 198, 76], [235, 106, 49, 0]);
h("Low Pass", 4, 165, 207, [468, 191, 61], [330, 398, 64, 0]);
h("Escape Velocity", 4, 230, 260, [384, 235, 80, 1.6], [537, 393, 54, 0]);
h("Twin Suns", 4, 247, 191, [294, 126, 63], [512, 343, 74]);
h("Binary", 4, 360, 149, [314, 216, 66], [518, 279, 45]);
h("Dust Lane", 4, 114, 342, [261, 289, 63], [535, 192, 67]);
h("Parallax", 4, 353, 310, [244, 209, 58], [493, 336, 67], [636, 126, 38]);
h("Rosette", 4, 126, 130, [235, 194, 47], [460, 114, 53], [489, 371, 61]);
h("Crossfire", 5, 230, 338, [256, 338, 55], [406, 177, 59], [595, 312, 43]);
h("Pulsar", 5, 395, 137, [325, 312, 66], [535, 226, 53], [390, 85, 38]);
h(
  "The Cluster",
  5,
  215,
  198,
  [239, 130, 54],
  [346, 348, 62],
  [502, 184, 69],
  [631, 382, 43],
);
h(
  "Deep Cut",
  5,
  138,
  320,
  [244, 285, 62],
  [383, 117, 59],
  [506, 336, 61],
  [650, 176, 37],
);
h("Red Giant", 4, 270, 250, [451, 251, 91]);
h("Tidal Lock", 4, 397, 178, [336, 228, 75], [656, 258, 55]);
h("Periapsis", 5, 165, 241, [405, 188, 69], [672, 137, 58]);
h("Singularity", 5, 350, 140, [384, 254, 93, 2.7], [655, 348, 48]);
h("Solar Flare", 5, 203, 358, [274, 322, 68], [448, 185, 61], [655, 282, 47]);
h("Penumbra", 5, 315, 191, [246, 199, 59], [480, 333, 84], [649, 111, 47]);
h("Last Signal", 6, 122, 317, [282, 181, 62], [504, 285, 72], [644, 402, 51]);
h(
  "No Return",
  6,
  375,
  126,
  [247, 278, 63],
  [402, 105, 52],
  [493, 332, 70],
  [665, 214, 43],
);
h(
  "Event Horizon",
  6,
  245,
  245,
  [253, 136, 61],
  [412, 258, 85, 3],
  [598, 385, 55],
  [684, 153, 47],
);
