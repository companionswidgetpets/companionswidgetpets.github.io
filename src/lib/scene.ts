/**
 * What a scene hands to scripts/tank.js: its animals and props with the pictures to draw
 * them from, in the page's language. Used by Tank.astro (a widget) and Opening.astro (the
 * open water at the top of a page).
 */
import { getImage } from 'astro:assets';
import bubblePicture from '../assets/props/bubble.png';
import { fishPicture, propPicture } from './pictures';
import { props as allProps, speciesById } from './site';

export interface Animal {
  /** The species' id in src/data/species.json. */
  species: string;
  /** Decides how it swims: the same seed swims the same way on every visit. */
  seed?: string;
  /** In the distance: smaller, slower and paler, from 1 (near) down. */
  far?: number;
  /** The part of the water's height it keeps to, from 0 (top) to 1, whatever is written there. */
  lane?: [number, number];
  /** Only on phones, or only on anything wider. */
  only?: 'phone' | 'wide';
}

export interface PlacedProp {
  prop: string;
  x: number;
  y: number;
  side: number;
  flipped?: boolean;
}

type Names = (thing: { names: Record<string, string> }) => string;

export function sceneFish(id: string, animals: Animal[], name: Names) {
  return Promise.all(
    animals.map(async ({ species, seed, far, lane, only }, i) => {
      const s = speciesById(species);
      const picture = await fishPicture(s.id);
      return {
        seed: seed ?? `${id}-${i}`,
        alt: name(s),
        far,
        lane,
        only,
        species: {
          image: picture.src,
          srcset: picture.srcset,
          tankScale: s.tankScale,
          swimStyle: s.swimStyle,
          footing: s.footing,
          ...('bug' in s ? { bug: s.bug } : {}),
        },
      };
    })
  );
}

/** One prop's picture and measurements. */
export async function sceneProp(id: string) {
  const prop = allProps.find((x) => x.id === id);
  if (!prop) throw new Error(`Unknown prop "${id}"`);
  const picture = await propPicture(prop.raw);
  return { image: picture.src, srcset: picture.srcset, size: prop.size, footprint: prop.footprint };
}

export function sceneProps(placed: PlacedProp[]) {
  return Promise.all(placed.map(async ({ prop, x, y, side, flipped }) => ({ x, y, side, flipped: Boolean(flipped), prop: await sceneProp(prop) })));
}

/** The bubble's picture. */
export const bubble = async () => (await getImage({ src: bubblePicture, width: 64, format: 'webp' })).src;
