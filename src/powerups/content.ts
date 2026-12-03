import type { ItemId } from './sprites';

/**
 * Expertise as four power-ups: what each capability is and what it does for a client.
 * The categories, descriptions and tools are Pelumi's own. Product design keeps its
 * process (SureSay's "Empathise, define, ideate, design, test").
 *
 * No tools are listed for engineering: add `tools` when there are, and the panel shows them.
 */

export interface PowerUp {
  id: ItemId;
  number: string;
  item: string;
  name: string;
  skills: string[];
  /** The item's colour: its light in the chamber and its marks in the panel. */
  colour: string;
  /** At most four lines in the desktop panel. */
  summary: string;
  process?: string[];
  tools?: string[];
  /** Blocks hang at different heights, in tiles above the floor (to the block's underside). */
  height: number;
}

export const powerUps: PowerUp[] = [
  {
    id: 'mushroom',
    number: '01',
    item: 'Mushroom',
    name: 'Product design',
    skills: ['UI/UX design', 'UX research', 'Product strategy'],
    colour: '#e84444',
    summary:
      'I design digital products that turn complex problems into effortless experiences, helping businesses attract customers, improve conversions and turn more users into paying customers.',
    process: ['Empathise', 'Define', 'Ideate', 'Design', 'Test'],
    tools: ['Figma', 'Miro', 'Microsoft Excel', 'AI Tools'],
    height: 4.5,
  },
  {
    id: 'flower',
    number: '02',
    item: 'Fire flower',
    name: 'Product development',
    skills: ['Web development', 'App development'],
    colour: '#f07a2a',
    summary:
      'From Figma designs to live, animated websites and fully functional mobile apps. I bring digital products to life, helping businesses reach more customers, deliver better experiences and generate revenue.',
    tools: ['React', 'Next.js', 'JavaScript', 'TypeScript', 'AI Tools'],
    height: 6.75,
  },
  {
    id: 'star',
    number: '03',
    item: 'Super star',
    name: 'Branding & creative direction',
    skills: ['Branding', 'Graphic design', 'Visual identity'],
    colour: '#f4d84b',
    summary:
      'I build distinctive brand identities that make businesses recognisable, communicate value and earn customer trust. From logos and visual systems to illustration and motion, every detail works towards a brand people remember.',
    tools: ['Adobe Illustrator', 'Adobe Photoshop', 'Figma', 'After Effects', 'AI Tools'],
    height: 5.25,
  },
  {
    id: 'leaf',
    number: '04',
    item: 'Super leaf',
    name: 'Engineering',
    skills: ['Electrical design', 'Technical problem solving'],
    colour: '#57c25b',
    summary:
      'My Electrical Engineering background shaped how I approach problems: with structure, precision and an understanding of how things work. It influences how I think through design challenges, balance functionality with aesthetics, and create solutions that are not only beautiful but work intelligently.',
    height: 7.5,
  },
];

export const powerUpsIntro = {
  eyebrow: 'Expertise · Power-ups',
  title: ['The things', 'that power', 'my work.'],
  lead: 'Four power-ups, each one backed by real work. Choose a block to see what it unlocks.',
};
