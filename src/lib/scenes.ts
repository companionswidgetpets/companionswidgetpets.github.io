/**
 * Which water each page opens in, and who is in it. A page hands the same one to Base.astro
 * (`water`), which colours the window, and to Opening.astro, which fills it. A pack's page and
 * a blog post have their own: their water and their animals are what they are about.
 *
 * The first five animals are there on every screen, the rest only where there is room.
 */
import type { Bed } from './beds';
import type { Animal } from './scene';
import { packStyle } from './tanks';
import type { Pack } from './site';

export interface PageScene {
  style: string;
  habitat?: 'tank' | 'garden';
  /** What grows there, where the water doesn't say. */
  bed?: Bed;
  fish: (string | Animal)[];
}

export const scenes = {
  packs: { style: 'minimal', fish: ['regal_tang', 'sea_turtle', 'goldfish', 'crab', 'octopus', 'dolphin', 'axolotl', 'moorish_idol', 'betta'] },
  gardens: { style: 'pond', habitat: 'garden', fish: ['blue_morpho', 'monarch', 'luna_moth', 'honey_bee', 'caterpillar', 'tiger_swallowtail', 'peacock'] },
  styles: { style: 'minimal', fish: ['seahorse', 'angelfish', 'jellyfish', 'starfish', 'neon', 'regal_tang', 'puffer', 'betta'] },
  blog: { style: 'minimal', fish: ['clownfish', 'axolotl', 'yellow_butterfly', 'octopus', 'hermit_crab', 'squid', 'discus'] },
  help: { style: 'minimal', fish: ['puffer', 'parrot_fish', 'crab', 'seahorse', 'cuttlefish', 'tang'] },
  whatsNew: { style: 'minimal', fish: ['plesiosaur', 'cuttlefish', 'crab', 'ichthyosaurus', 'ammonite', 'rock_goby'] },
  support: { style: 'minimal', fish: ['octopus', 'robot', 'hermit_crab', 'puffer', 'squid'] },
  press: { style: 'minimal', fish: ['squid', 'octopus', 'cuttlefish', 'goldfish', 'starfish'] },
  privacy: { style: 'minimal', fish: ['hermit_crab', 'terrapin', 'sea_turtle', 'puffer', 'ammonite'] },
  lost: { style: 'deepOcean', fish: ['ghost', 'submarine', 'jellyfish', 'skeleton'] },
} satisfies Record<string, PageScene>;

/** A help answer's scene follows its category. */
export const helpScenes: Record<string, PageScene> = {
  'getting-started': { style: 'minimal', fish: ['tang', 'sardine', 'puffer', 'starfish', 'goldfish'] },
  widgets: { style: 'minimal', fish: ['clownfish', 'regal_tang', 'seahorse', 'crab', 'yellow_butterfly'] },
  'fish-and-packs': { style: 'minimal', fish: ['goldfish', 'betta', 'sea_turtle', 'starfish', 'octopus', 'guppy'] },
  gardens: { style: 'pond', habitat: 'garden', fish: ['monarch', 'blue_morpho', 'honey_bee', 'caterpillar', 'luna_moth'] },
  'tanks-and-styles': { style: 'minimal', fish: ['discus', 'angelfish', 'hermit_crab', 'seahorse', 'dartfish'] },
  complications: { style: 'minimal', fish: ['balloon', 'tuna', 'starfish', 'moorish_idol', 'sea_turtle'] },
  'other-devices': { style: 'minimal', fish: ['dolphin', 'manta', 'submarine', 'crab', 'jellyfish'] },
  'privacy-and-purchases': { style: 'minimal', fish: ['hermit_crab', 'terrapin', 'puffer', 'goldfish', 'sardine'] },
  troubleshooting: { style: 'minimal', fish: ['robot', 'octopus', 'squid', 'sea_urchin', 'minnow'] },
};

/** A pack's page is in the water that flatters the pack, with the pack itself in it. */
export const packScene = (pack: Pack): PageScene => ({
  style: packStyle[pack.id] ?? 'minimal',
  habitat: pack.habitat === 'garden' ? 'garden' : 'tank',
  bed: pack.id === 'dinosaur' ? 'fossils' : undefined,
  fish: pack.species,
});
