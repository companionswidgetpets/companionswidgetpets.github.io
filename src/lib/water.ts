/**
 * The water at the top of each page, in the colours of the app's nine styles: a colour at the
 * surface, a second where the page's words end and a third just above the white the rest of
 * the page is on. The words are in ink on the light waters and in white on the deep ones, and
 * every pair below keeps at least 4.5:1 all the way down to where the words end.
 */
type Colour = [number, number, number];

const WHITE: Colour = [255, 255, 255];
const mix = (a: Colour, b: Colour, k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k)) as Colour;
const css = (c: Colour) => `rgb(${c.join(' ')})`;

const light = (surface: Colour) => ({ surface, words: mix(surface, WHITE, 0.6), bed: mix(surface, WHITE, 0.86), deep: false });
const deep = (surface: Colour, words: Colour, bed: Colour) => ({ surface, words, bed, deep: true });

const waters: Record<string, { surface: Colour; words: Colour; bed: Colour; deep: boolean }> = {
  minimal: light([110, 185, 250]),
  pond: light([128, 210, 142]),
  reed: light([112, 208, 172]),
  blossom: light([252, 164, 201]),
  pumpkin: light([253, 178, 104]),
  lavender: light([206, 168, 247]),
  holly: deep([176, 26, 38], [205, 44, 53], [255, 196, 198]),
  deepOcean: deep([24, 66, 148], [44, 103, 194], [178, 210, 249]),
  dark: deep([18, 21, 36], [56, 63, 94], [186, 194, 220]),
};

export interface Water {
  /** Whether the words on it are white. */
  deep: boolean;
  /** The surface's colour, for the browser's own bars (`theme-color`). */
  surface: string;
  /** The custom properties the page's opening is painted with. */
  vars: string;
}

/** The meadow a garden's page opens on, under a sky of its style. */
const MEADOW: Colour = [200, 238, 196];

export function waterOf(style: string, habitat: string = 'tank'): Water {
  const garden = habitat === 'garden';
  // A garden's sky is blue, whatever its water, unless its style is one of the pretty ones.
  const id = garden && ['pond', 'reed', 'minimal'].includes(style) ? 'minimal' : style;
  const water = waters[id] ?? waters.minimal;
  const bed = garden && !water.deep ? MEADOW : water.bed;
  return {
    deep: water.deep,
    surface: css(water.surface),
    vars: `--sky:${css(water.surface)};--sky-words:${css(water.words)};--sky-bed:${css(bed)}`,
  };
}
