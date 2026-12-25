import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

// The fish and prop pictures, copied from the app by tools/sync-from-app.py. They go
// through Astro's image pipeline so the site serves WebP at a sensible size, and the
// tank script gets the final URLs.
const fishFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/fish/*.png', { eager: true });
const propFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/props/*.png', { eager: true });

const shotFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/screenshots/*.png', { eager: true });

/** The App Store screenshots, in file-name order. */
export const screenshots: ImageMetadata[] = Object.keys(shotFiles)
  .sort()
  .map((key) => shotFiles[key].default);

export function fishMeta(id: string): ImageMetadata {
  const file = fishFiles[`../assets/fish/${id}.png`];
  if (!file) throw new Error(`No picture for fish "${id}" in src/assets/fish`);
  return file.default;
}

export function propMeta(id: string): ImageMetadata {
  const file = propFiles[`../assets/props/${id}.png`];
  if (!file) throw new Error(`No picture for prop "${id}" in src/assets/props`);
  return file.default;
}

/** An <Image>'s size, for a square picture drawn so many pixels wide on a wide window and so
 *  many on a phone: the browser fetches the smallest one that is sharp there. */
export function drawn(wide: number, phone = wide, most = 256) {
  const [w, p] = [Math.round(wide), Math.round(phone)];
  return {
    width: w,
    height: w,
    widths: [64, 96, 128, 160, 192, 256, 300].filter((width) => width <= most),
    sizes: w === p ? `${w}px` : `(max-width: 700px) ${p}px, ${w}px`,
  };
}

/** A picture the tank script draws: a fallback URL and the same picture at smaller widths. */
export interface Picture {
  src: string;
  srcset: string;
}

/* The widths a tank picture is offered at. A fish is drawn 20–80 CSS pixels across and a
   prop up to about 120, so on most screens the browser takes one of the small ones; the
   tank script tells it the drawn width (`sizes`) once it knows it. */
const tankWidths = [64, 128, 192];

async function tankPicture(meta: ImageMetadata): Promise<Picture> {
  const widths = [...tankWidths.filter((w) => w < meta.width), meta.width];
  const image = await getImage({ src: meta, widths, format: 'webp', quality: 88 });
  return { src: image.src, srcset: image.srcSet.attribute };
}

/** A fish picture for a tank, up to 256px (the pictures' own size), WebP. */
export function fishPicture(id: string): Promise<Picture> {
  return tankPicture(fishMeta(id));
}

/** A prop picture for a tank, up to its own size, WebP. */
export function propPicture(id: string): Promise<Picture> {
  return tankPicture(propMeta(id));
}
