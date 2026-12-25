/**
 * What grows along the foot of a page's opening, from the app's own props: tall at the sides,
 * where there are no words to hide, and low in the middle, where the animals are.
 */
export interface Plant {
  prop: string;
  /** Where its middle stands across the window, in percent. */
  x: number;
  /** How tall its picture is, in pixels. */
  height: number;
  /** How much of it is below the ground. */
  sink?: number;
  flipped?: boolean;
  /** The same on a phone, [x, height]; without it the plant is left out there. */
  phone?: [number, number];
}

const reef: Plant[] = [
  { prop: 'ferns', x: 1.5, height: 300, sink: 18, phone: [1, 158] },
  { prop: 'ferns', x: 8, height: 214, sink: 16, flipped: true },
  { prop: 'ferns', x: 98, height: 286, sink: 18, flipped: true, phone: [98, 146] },
  { prop: 'ferns', x: 91.5, height: 206, sink: 16 },
  { prop: 'coral', x: 12.5, height: 160, sink: 12, phone: [17, 98] },
  { prop: 'tubeSponge', x: 5, height: 122, sink: 10, phone: [3, 70] },
  { prop: 'sponge', x: 87.5, height: 158, sink: 12, phone: [86, 94] },
  { prop: 'anemone', x: 95, height: 124, sink: 10, phone: [99, 74] },
  { prop: 'brainCoral', x: 18.5, height: 86, sink: 12 },
  { prop: 'pebble', x: 24.5, height: 62, sink: 14 },
  { prop: 'rock', x: 80.5, height: 82, sink: 14 },
];

const pond: Plant[] = [
  { prop: 'vallisneria', x: 2, height: 300, sink: 16, phone: [2, 164] },
  { prop: 'vallisneria', x: 9.5, height: 212, sink: 14, flipped: true },
  { prop: 'vallisneria', x: 98, height: 282, sink: 16, flipped: true, phone: [98, 150] },
  { prop: 'vallisneria', x: 90.5, height: 218, sink: 14 },
  { prop: 'plants', x: 14.5, height: 150, sink: 14, phone: [17, 92] },
  { prop: 'branches', x: 85, height: 152, sink: 12, phone: [84, 96] },
  { prop: 'plants', x: 95.5, height: 122, sink: 12, flipped: true },
  { prop: 'rock', x: 5.5, height: 100, sink: 14, phone: [2, 62] },
  { prop: 'pebble', x: 21, height: 70, sink: 14 },
  { prop: 'pebble', x: 78, height: 60, sink: 14 },
];

const deep: Plant[] = [
  { prop: 'ferns', x: 1.5, height: 280, sink: 18, phone: [1, 152] },
  { prop: 'ferns', x: 98.5, height: 262, sink: 18, flipped: true, phone: [99, 142] },
  { prop: 'rockPillar', x: 8, height: 186, sink: 12, phone: [15, 104] },
  { prop: 'coral', x: 91.5, height: 168, sink: 12, phone: [87, 98] },
  { prop: 'brownRock', x: 14, height: 112, sink: 18 },
  { prop: 'tubeSponge', x: 4, height: 124, sink: 10, phone: [2, 72] },
  { prop: 'rock', x: 85, height: 104, sink: 16, phone: [98, 66] },
  { prop: 'anemone', x: 96.5, height: 118, sink: 10 },
  { prop: 'pearl', x: 79, height: 78, sink: 10 },
  { prop: 'conch', x: 20.5, height: 66, sink: 12 },
];

/** For the prehistoric ones. */
const fossils: Plant[] = [
  { prop: 'ferns', x: 1.5, height: 276, sink: 18, phone: [1, 150] },
  { prop: 'ferns', x: 98.5, height: 258, sink: 18, flipped: true, phone: [99, 140] },
  { prop: 'rockPillar', x: 91.5, height: 190, sink: 12, phone: [87, 106] },
  { prop: 'skull', x: 12, height: 156, sink: 16, phone: [15, 96] },
  { prop: 'brownRock', x: 5, height: 118, sink: 18, phone: [1, 70] },
  { prop: 'fossil', x: 84, height: 112, sink: 20 },
  { prop: 'brownRock', x: 97, height: 104, sink: 18 },
  { prop: 'pebble', x: 20, height: 66, sink: 14 },
];

/** For Holly, whose ready-made tanks are the Christmas ones. */
const christmas: Plant[] = [
  { prop: 'evergreen', x: 1, height: 262, sink: 14, phone: [0, 142] },
  { prop: 'evergreen', x: 99, height: 246, sink: 14, phone: [100, 134] },
  { prop: 'christmasTree', x: 8, height: 226, sink: 12, phone: [15, 128] },
  { prop: 'christmasTree', x: 91.5, height: 204, sink: 12 },
  { prop: 'snowman', x: 85.5, height: 132, sink: 12, phone: [87, 92] },
  { prop: 'present', x: 14.5, height: 86, sink: 12, phone: [28, 54] },
  { prop: 'present', x: 95.5, height: 92, sink: 12, phone: [97, 58] },
  { prop: 'pebble', x: 20, height: 58, sink: 14 },
];

/** A garden: flowers all the way along, for the bugs to choose from. */
const garden: Plant[] = [
  { prop: 'tree', x: 5, height: 210, sink: 18, phone: [3, 150] },
  { prop: 'tree', x: 95.5, height: 204, sink: 18, phone: [97, 142] },
  { prop: 'bush', x: 13, height: 104, sink: 18, phone: [22, 74] },
  { prop: 'bush', x: 45, height: 84, sink: 18 },
  { prop: 'bush', x: 79, height: 100, sink: 18, phone: [75, 70] },
  { prop: 'fence', x: 31, height: 92, sink: 10 },
  { prop: 'postBox', x: 69, height: 98, sink: 12 },
  { prop: 'sunflower', x: 10.5, height: 134, sink: 12, phone: [14, 100] },
  { prop: 'lavender', x: 16.5, height: 118, sink: 12, phone: [29, 88] },
  { prop: 'tulip', x: 21, height: 96, sink: 10 },
  { prop: 'rose', x: 25, height: 92, sink: 10, phone: [40, 70] },
  { prop: 'lavender', x: 33, height: 108, sink: 12 },
  { prop: 'tulip', x: 38.5, height: 84, sink: 10, phone: [50, 68] },
  { prop: 'rose', x: 49.5, height: 82, sink: 10 },
  { prop: 'lavender', x: 54, height: 100, sink: 12, phone: [60, 80] },
  { prop: 'wateringCan', x: 59, height: 72, sink: 8 },
  { prop: 'sunflower', x: 64, height: 112, sink: 12, phone: [70, 88] },
  { prop: 'tulip', x: 73.5, height: 92, sink: 10 },
  { prop: 'rose', x: 78, height: 94, sink: 10, phone: [82, 72] },
  { prop: 'lavender', x: 83, height: 120, sink: 12 },
  { prop: 'sunflower', x: 88.5, height: 138, sink: 12, phone: [89, 104] },
  { prop: 'tulip', x: 98, height: 100, sink: 10 },
];

/** The home page's garden, taller and fuller: it has half a window to itself. */
const meadow: Plant[] = [
  { prop: 'tree', x: 6, height: 300, sink: 26, phone: [6, 186] },
  { prop: 'evergreen', x: 17.5, height: 250, sink: 22 },
  { prop: 'tree', x: 95, height: 280, sink: 24, phone: [95, 174] },
  { prop: 'evergreen', x: 84, height: 226, sink: 20 },
  { prop: 'bush', x: 27, height: 130, sink: 22, phone: [27, 81] },
  { prop: 'bush', x: 73, height: 126, sink: 22 },
  { prop: 'fence', x: 33.5, height: 116, sink: 12 },
  { prop: 'fence', x: 40.5, height: 116, sink: 12 },
  { prop: 'postBox', x: 66.5, height: 132, sink: 12, phone: [66.5, 82] },
  { prop: 'sunflower', x: 12, height: 168, sink: 14, phone: [12, 124] },
  { prop: 'lavender', x: 2.5, height: 150, sink: 14 },
  { prop: 'tulip', x: 22, height: 122, sink: 12, phone: [22, 90] },
  { prop: 'rose', x: 30, height: 116, sink: 12 },
  { prop: 'lavender', x: 36.5, height: 138, sink: 14, phone: [36.5, 102] },
  { prop: 'tulip', x: 45, height: 104, sink: 12 },
  { prop: 'sunflower', x: 51, height: 138, sink: 14, phone: [51, 102] },
  { prop: 'rose', x: 56.5, height: 104, sink: 12 },
  { prop: 'lavender', x: 61.5, height: 130, sink: 14, phone: [61.5, 96] },
  { prop: 'tulip', x: 71, height: 114, sink: 12 },
  { prop: 'sunflower', x: 77.5, height: 162, sink: 14, phone: [77.5, 120] },
  { prop: 'rose', x: 82.5, height: 120, sink: 12 },
  { prop: 'lavender', x: 89, height: 152, sink: 14, phone: [89, 112] },
  { prop: 'tulip', x: 98, height: 128, sink: 12 },
  { prop: 'wateringCan', x: 47.8, height: 84, sink: 8 },
];

export const beds = { reef, pond, deep, fossils, christmas, garden, meadow };
export type Bed = keyof typeof beds;

/** The bed that suits a tank's or garden's water. */
export function bedOf(style: string, habitat: string = 'tank'): Bed {
  if (habitat === 'garden') return 'garden';
  return ({ pond: 'pond', reed: 'pond', deepOcean: 'deep', dark: 'deep', holly: 'christmas' } as Record<string, Bed>)[style] ?? 'reef';
}
