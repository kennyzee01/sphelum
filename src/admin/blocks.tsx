/**
 * The case-study builder's vocabulary: a form for every kind of block in src/cases/types.ts, a
 * starting value for each, and a one-line summary for the outline.
 */

import type { Block, CaseStudy } from '../cases/types';
import type { Field } from './form';

type Kind = Block['kind'];

const note: Field[] = [
  { k: 'title', label: 'Title', type: 'text' },
  { k: 'text', label: 'Text', type: 'textarea' },
];

const layer: Field[] = [
  { k: 'image', label: 'Interface piece', type: 'img' },
  { k: 'x', label: 'Left (%)', type: 'number', step: 0.5 },
  { k: 'y', label: 'Top (%)', type: 'number', step: 0.5 },
  { k: 'w', label: 'Width (%)', type: 'number', step: 0.5 },
  { k: 'mx', label: 'Left on phones (%)', type: 'number', step: 0.5 },
  { k: 'my', label: 'Top on phones (%)', type: 'number', step: 0.5 },
  { k: 'mw', label: 'Width on phones (%)', type: 'number', step: 0.5 },
  { k: 'speed', label: 'Drift as you scroll (−1 to 1)', type: 'number', step: 0.05, min: -1, max: 1 },
  { k: 'wide', label: 'Leave out on phones', type: 'bool' },
];
export const layersField: Field = { k: 'layers', label: 'Interface pieces over the photo', type: 'list', item: 'Piece', of: layer, title: (v) => String((v.image as { alt?: string } | undefined)?.alt ?? '') };

/** Numbers as [label, value] rows. */
function Results({ value, onChange }: { value: Array<[string, number]>; onChange: (v: unknown) => void }) {
  return (
    <div className="ad-pairs">
      {value.map(([label, n], i) => (
        <div key={i} className="ad-pairs__row">
          <input className="ad-input" aria-label="Answer" value={label} onChange={(e) => onChange(value.map((r, j) => (j === i ? [e.target.value, r[1]] : r)))} />
          <input className="ad-input ad-input--num" aria-label="Percent" type="number" value={n} onChange={(e) => onChange(value.map((r, j) => (j === i ? [r[0], Number(e.target.value)] : r)))} />
          <button type="button" className="ad-icon-btn ad-icon-btn--danger" aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))}>
            ×
          </button>
        </div>
      ))}
      <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => onChange([...value, ['', 0]])}>
        + Add an answer
      </button>
    </div>
  );
}

function Labels({ value, onChange }: { value: [string, string]; onChange: (v: unknown) => void }) {
  return (
    <div className="ad-pairs__row">
      <input className="ad-input" aria-label="Before label" placeholder="Before" value={value?.[0] ?? ''} onChange={(e) => onChange([e.target.value, value?.[1] ?? ''])} />
      <input className="ad-input" aria-label="After label" placeholder="After" value={value?.[1] ?? ''} onChange={(e) => onChange([value?.[0] ?? '', e.target.value])} />
    </div>
  );
}

function Cells({ columns, value, onChange }: { columns: string[]; value: boolean[]; onChange: (v: unknown) => void }) {
  return (
    <div className="ad-cells">
      {columns.map((c, i) => (
        <label key={c + i} className="ad-check">
          <input type="checkbox" checked={!!value?.[i]} onChange={(e) => onChange(columns.map((_, j) => (j === i ? e.target.checked : !!value?.[j])))} />
          {c}
        </label>
      ))}
    </div>
  );
}

export const kinds: Array<{ kind: Kind; label: string; hint: string }> = [
  { kind: 'opener', label: 'Chapter opener', hint: 'Small label, large title, a short paragraph.' },
  { kind: 'prose', label: 'Text', hint: 'A title beside paragraphs, with optional facts.' },
  { kind: 'statement', label: 'Statement', hint: 'One very large line.' },
  { kind: 'image', label: 'Image', hint: 'One picture with a caption.' },
  { kind: 'bleed', label: 'Full-width image', hint: 'Edge to edge, drifting as you scroll.' },
  { kind: 'feature', label: 'Image and text', hint: 'A picture beside a short text.' },
  { kind: 'gallery', label: 'Gallery', hint: 'Two, three, phone screens or a sideways strip.' },
  { kind: 'compare', label: 'Before and after', hint: 'Two pictures with a slider.' },
  { kind: 'page', label: 'Full page in a browser', hint: 'A long capture scrolling inside a window.' },
  { kind: 'annotated', label: 'Annotated screen', hint: 'A screen with numbered notes.' },
  { kind: 'sequence', label: 'Pinned sequence', hint: 'Pictures replace each other as steps scroll by.' },
  { kind: 'reel', label: 'Sideways reel', hint: 'Large frames sliding sideways.' },
  { kind: 'scene', label: 'Photo with interface', hint: 'A photograph with interface pieces over it.' },
  { kind: 'film', label: 'Video', hint: 'A film that plays by itself in view.' },
  { kind: 'embed', label: 'YouTube or Vimeo', hint: 'An embedded video.' },
  { kind: 'points', label: 'Points', hint: 'Titled notes, optionally numbered.' },
  { kind: 'numbers', label: 'Figures', hint: 'Numbers that count up. Real figures only.' },
  { kind: 'survey', label: 'Survey results', hint: 'Questions with bars.' },
  { kind: 'table', label: 'Comparison table', hint: 'Features across products.' },
  { kind: 'profile', label: 'Persona (editorial)', hint: 'One person, portrait and story.' },
  { kind: 'personas', label: 'Personas', hint: 'Several people side by side.' },
  { kind: 'palette', label: 'Colours and type', hint: 'The palette and typeface.' },
  { kind: 'live', label: 'Live site band', hint: 'A line and the live-site button, if the project has one.' },
  { kind: 'video', label: 'Video slot (legacy)', hint: 'A placeholder slot from the original pages.' },
];

export const kindLabel = (k: Kind) => kinds.find((x) => x.kind === k)?.label ?? k;

export function blockFields(b: Block): Field[] {
  switch (b.kind) {
    case 'opener':
      return [
        { k: 'label', label: 'Label', type: 'text' },
        { k: 'title', label: 'Title', type: 'rich' },
        { k: 'text', label: 'Text', type: 'textarea' },
      ];
    case 'prose':
      return [
        { k: 'title', label: 'Title', type: 'rich' },
        { k: 'body', label: 'Paragraphs', type: 'lines', hint: 'One paragraph per line.', rows: 6 },
        { k: 'facts', label: 'Facts', type: 'pairs', a: 'Label', b: 'Value' },
      ];
    case 'statement':
      return [
        { k: 'text', label: 'Statement', type: 'rich' },
        { k: 'note', label: 'Note beneath', type: 'textarea' },
      ];
    case 'image':
      return [
        { k: 'image', label: 'Picture', type: 'img', frame: true },
        { k: 'caption', label: 'Caption', type: 'text' },
        { k: 'wide', label: 'Wider than the text column', type: 'bool' },
      ];
    case 'bleed':
      return [
        { k: 'image', label: 'Picture', type: 'img' },
        { k: 'title', label: 'Title over it', type: 'rich' },
        { k: 'caption', label: 'Caption', type: 'text' },
      ];
    case 'feature':
      return [
        { k: 'image', label: 'Picture', type: 'img', frame: true },
        { k: 'label', label: 'Label', type: 'text' },
        { k: 'title', label: 'Title', type: 'rich' },
        { k: 'text', label: 'Text', type: 'textarea' },
        { k: 'flip', label: 'Picture on the right', type: 'bool' },
      ];
    case 'gallery':
      return [
        {
          k: 'layout',
          label: 'Layout',
          type: 'select',
          options: [
            ['pair', 'Two side by side'],
            ['trio', 'Three in a row'],
            ['phones', 'Phone screens'],
            ['track', 'Sideways strip'],
          ],
        },
        { k: 'images', label: 'Pictures', type: 'imgs', frame: true },
        { k: 'captions', label: 'A caption for each picture', type: 'lines', hint: 'One per line, in order. Optional.' },
        { k: 'caption', label: 'Caption for the whole gallery', type: 'text' },
      ];
    case 'compare':
      return [
        { k: 'before', label: 'Before', type: 'img', frame: true },
        { k: 'after', label: 'After', type: 'img', frame: true },
        { k: 'labels', label: 'Labels', type: 'custom', render: (v, set) => <Labels value={v as [string, string]} onChange={set} /> },
        { k: 'caption', label: 'Caption', type: 'text' },
      ];
    case 'page':
      return [
        { k: 'image', label: 'Full-length page capture', type: 'img' },
        { k: 'label', label: 'Label', type: 'text' },
        { k: 'title', label: 'Title', type: 'rich' },
        { k: 'text', label: 'Text', type: 'textarea' },
        { k: 'caption', label: 'Caption', type: 'text' },
      ];
    case 'annotated':
      return [
        { k: 'image', label: 'Screen', type: 'img', frame: true },
        { k: 'side', label: 'Screens beside it', type: 'imgs', frame: true },
        {
          k: 'marks',
          label: 'Notes',
          type: 'list',
          item: 'Note',
          of: [...note, { k: 'x', label: 'Across (%)', type: 'number', min: 0, max: 100 }, { k: 'y', label: 'Down (%)', type: 'number', min: 0, max: 100 }],
          title: (v) => String(v.title ?? ''),
          make: () => ({ title: '', text: '', x: 50, y: 50 }),
        },
        { k: 'caption', label: 'Caption', type: 'text' },
      ];
    case 'sequence':
      return [
        {
          k: 'steps',
          label: 'Steps',
          type: 'list',
          item: 'Step',
          of: [
            { k: 'image', label: 'Picture', type: 'img', frame: true },
            { k: 'label', label: 'Label', type: 'text' },
            { k: 'title', label: 'Title', type: 'rich' },
            { k: 'text', label: 'Text', type: 'textarea' },
            { k: 'ground', label: 'Background colour', type: 'color' },
            { k: 'ink', label: 'Text colour', type: 'color' },
          ],
          title: (v) => String(v.title ?? ''),
        },
      ];
    case 'reel':
      return [
        {
          k: 'slides',
          label: 'Frames',
          type: 'list',
          item: 'Frame',
          of: [
            { k: 'image', label: 'Picture', type: 'img' },
            { k: 'label', label: 'Label', type: 'text' },
            { k: 'title', label: 'Title', type: 'rich' },
            { k: 'text', label: 'Text', type: 'textarea' },
            { k: 'focus', label: 'Focus on phones', type: 'text', placeholder: '50% 50%' },
            {
              k: 'layer',
              label: 'Interface piece',
              type: 'group',
              optional: true,
              of: [
                { k: 'image', label: 'Picture', type: 'img' },
                { k: 'side', label: 'Side', type: 'select', options: [['left', 'Left'], ['right', 'Right']] },
              ],
            },
          ],
          title: (v) => String(v.title ?? ''),
        },
      ];
    case 'scene':
      return [
        { k: 'photo', label: 'Photograph', type: 'img' },
        layersField,
        { k: 'focus', label: 'Focus on phones', type: 'text', placeholder: '50% 50%' },
        { k: 'label', label: 'Label', type: 'text' },
        { k: 'title', label: 'Title', type: 'rich' },
        { k: 'text', label: 'Text', type: 'textarea' },
        { k: 'caption', label: 'Caption', type: 'text' },
      ];
    case 'film':
      return [
        { k: 'src', label: 'Video', type: 'src', accept: 'video' },
        { k: 'poster', label: 'Poster', type: 'src', accept: 'image' },
        { k: 'label', label: 'What it shows', type: 'text', hint: 'Its caption and accessible name.' },
        { k: 'duration', label: 'Duration', type: 'text', placeholder: '0:45' },
        { k: 'autoplay', label: 'Plays by itself in view (on unless switched off)', type: 'custom', render: (v, set) => <Toggle on={v !== false} set={(on) => set(on ? undefined : false)} /> },
        { k: 'sound', label: 'Has a soundtrack (gets a sound control)', type: 'bool', hint: 'Only if the file really has sound.' },
        { k: 'loop', label: 'Loops', type: 'bool' },
        { k: 'fit', label: 'Display', type: 'select', options: [['contain', 'Whole frame'], ['cover', 'Fill the screen']] },
      ];
    case 'embed':
      return [
        { k: 'url', label: 'YouTube or Vimeo link', type: 'url', hint: 'Other sites are refused, for safety.' },
        { k: 'title', label: 'What it shows', type: 'text' },
        { k: 'caption', label: 'Caption', type: 'text' },
      ];
    case 'points':
      return [
        { k: 'items', label: 'Points', type: 'list', item: 'Point', of: note, title: (v) => String(v.title ?? '') },
        { k: 'numbered', label: 'Numbered', type: 'bool' },
      ];
    case 'numbers':
      return [
        {
          k: 'items',
          label: 'Figures',
          type: 'list',
          item: 'Figure',
          hint: 'Only figures from the project’s own record.',
          of: [
            { k: 'value', label: 'Value', type: 'number', step: 0.1 },
            { k: 'suffix', label: 'After the number', type: 'text', placeholder: '%, k, +' },
            { k: 'label', label: 'What it measures', type: 'text' },
          ],
          title: (v) => `${v.value ?? ''}${v.suffix ?? ''} ${v.label ?? ''}`,
        },
        { k: 'note', label: 'Note', type: 'textarea' },
      ];
    case 'survey':
      return [
        {
          k: 'questions',
          label: 'Questions',
          type: 'list',
          item: 'Question',
          of: [
            { k: 'q', label: 'Question', type: 'text' },
            { k: 'results', label: 'Answers (%)', type: 'custom', render: (v, set) => <Results value={(v as Array<[string, number]>) ?? []} onChange={set} /> },
            { k: 'note', label: 'Note', type: 'text' },
          ],
          title: (v) => String(v.q ?? ''),
          make: () => ({ q: '', results: [] }),
        },
        { k: 'note', label: 'Note', type: 'textarea' },
      ];
    case 'table':
      return [
        { k: 'columns', label: 'Columns', type: 'tags' },
        {
          k: 'rows',
          label: 'Rows',
          type: 'list',
          item: 'Row',
          of: [
            { k: 'name', label: 'Feature', type: 'text' },
            { k: 'cells', label: 'Has it', type: 'custom', render: (v, set) => <Cells columns={b.columns} value={v as boolean[]} onChange={set} /> },
          ],
          title: (v) => String(v.name ?? ''),
          make: () => ({ name: '', cells: b.columns.map(() => false) }),
        },
        { k: 'caption', label: 'Caption', type: 'text' },
      ];
    case 'profile':
      return [
        { k: 'image', label: 'Portrait', type: 'img' },
        { k: 'focus', label: 'Portrait focus', type: 'text', placeholder: '50% 50%' },
        { k: 'name', label: 'Name', type: 'text' },
        { k: 'facts', label: 'Facts', type: 'pairs', a: 'Label', b: 'Value' },
        { k: 'lede', label: 'Opening line', type: 'rich' },
        { k: 'story', label: 'Story', type: 'textarea', rows: 5 },
        { k: 'goals', label: 'Goals', type: 'lines' },
        { k: 'pains', label: 'Frustrations', type: 'lines' },
        { k: 'motivations', label: 'Motivations', type: 'group', optional: true, of: [{ k: 'title', label: 'Title', type: 'text' }, { k: 'items', label: 'Motivations', type: 'lines' }] },
        { k: 'caption', label: 'Caption', type: 'text' },
      ];
    case 'personas':
      return [
        {
          k: 'personas',
          label: 'People',
          type: 'list',
          item: 'Person',
          of: [
            { k: 'name', label: 'Name', type: 'text' },
            { k: 'meta', label: 'Age, role…', type: 'text' },
            { k: 'image', label: 'Portrait', type: 'img' },
            { k: 'background', label: 'Background', type: 'textarea' },
            { k: 'goals', label: 'Goals', type: 'lines' },
            { k: 'pains', label: 'Frustrations', type: 'lines' },
          ],
          title: (v) => String(v.name ?? ''),
          make: () => ({ name: '', meta: '', background: '', goals: [], pains: [] }),
        },
      ];
    case 'palette':
      return [
        {
          k: 'colours',
          label: 'Colours',
          type: 'list',
          item: 'Colour',
          of: [
            { k: 'name', label: 'Name', type: 'text' },
            { k: 'hex', label: 'Colour', type: 'color' },
            { k: 'role', label: 'Used for', type: 'text' },
          ],
          title: (v) => `${v.hex ?? ''} ${v.name ?? ''}`,
        },
        { k: 'note', label: 'Note', type: 'textarea' },
        { k: 'type', label: 'Typeface', type: 'group', optional: true, of: [{ k: 'family', label: 'Typeface', type: 'text' }, { k: 'text', label: 'How it is used', type: 'textarea' }] },
      ];
    case 'live':
      return [{ k: 'text', label: 'Line beside the button', type: 'text', hint: 'The band shows only when the project has a live website.' }];
    case 'video':
      return [
        { k: 'slot', label: 'Slot', type: 'text', hint: 'From the original pages. To add a film now, use a Video block instead.' },
        { k: 'still', label: 'Still', type: 'img' },
        { k: 'stillCaption', label: 'Still caption', type: 'text' },
      ];
  }
}

function Toggle({ on, set }: { on: boolean; set: (on: boolean) => void }) {
  return (
    <label className="ad-switch">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
      <span className="ad-switch__track" aria-hidden="true" />
      <span>{on ? 'On' : 'Off: waits for a press'}</span>
    </label>
  );
}

export function newBlock(kind: Kind): Block {
  const map: Record<Kind, unknown> = {
    opener: { kind, label: '', title: '' },
    prose: { kind, body: [''] },
    statement: { kind, text: '' },
    image: { kind },
    bleed: { kind },
    feature: { kind, title: '', text: '' },
    gallery: { kind, layout: 'pair', images: [] },
    compare: { kind, labels: ['Before', 'After'], caption: '' },
    page: { kind },
    annotated: { kind, marks: [] },
    sequence: { kind, steps: [] },
    reel: { kind, slides: [] },
    scene: { kind, layers: [] },
    film: { kind, src: '', poster: '', label: '' },
    embed: { kind, url: '', title: '' },
    points: { kind, items: [] },
    numbers: { kind, items: [] },
    survey: { kind, questions: [] },
    table: { kind, columns: [], rows: [] },
    profile: { kind, name: '', facts: [], lede: '', story: '', goals: [], pains: [] },
    personas: { kind, personas: [] },
    palette: { kind, colours: [] },
    live: { kind, text: '' },
    video: { kind, slot: '' },
  };
  return map[kind] as Block;
}

/** A block's words, for the outline. */
export function blockSummary(b: Block): string {
  const r = b as Record<string, unknown>;
  const first = ['title', 'text', 'label', 'name', 'caption', 'q'].map((k) => r[k]).find((v) => typeof v === 'string' && v);
  const alt = (r.image as { alt?: string } | undefined)?.alt;
  return String(first ?? alt ?? (Array.isArray(r.body) ? r.body[0] : '') ?? '').replace(/\*/g, '').slice(0, 90);
}

/** What a block needs before the page can be published; null when it's fine. */
export function blockProblem(b: Block): string | null {
  const r = b as Record<string, unknown>;
  const needsImage: Partial<Record<Kind, string>> = { image: 'image', bleed: 'image', feature: 'image', page: 'image', annotated: 'image', scene: 'photo', profile: 'image' };
  const k = needsImage[b.kind];
  if (k && !r[k]) return `${kindLabel(b.kind)}: choose a picture.`;
  if (b.kind === 'compare' && (!b.before || !b.after)) return 'Before and after: choose both pictures.';
  if (b.kind === 'film' && (!b.src || !b.label)) return 'Video: choose the file and say what it shows.';
  if (b.kind === 'gallery' && !b.images.length) return 'Gallery: add pictures.';
  return null;
}

export const fontChoices: Array<{ family: string; fonts: string; weight: number; italic?: boolean; tracking: string; upper?: boolean }> = [
  { family: 'Cormorant Garamond', fonts: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600', weight: 500, italic: true, tracking: '-0.025em' },
  { family: 'Bodoni Moda', fonts: 'Bodoni+Moda:ital,opsz,wght@0,6..96,500;1,6..96,500', weight: 500, italic: true, tracking: '-0.02em' },
  { family: 'Space Grotesk', fonts: 'Space+Grotesk:wght@500;700', weight: 700, tracking: '-0.05em' },
  { family: 'Inter Tight', fonts: 'Inter+Tight:ital,wght@0,500;0,600;1,500', weight: 500, tracking: '-0.05em' },
  { family: 'Archivo Black', fonts: 'Archivo+Black', weight: 400, tracking: '-0.03em', upper: true },
  { family: 'Montserrat', fonts: 'Montserrat:ital,wght@0,600;0,700;1,700', weight: 700, tracking: '-0.045em' },
  { family: 'Plus Jakarta Sans', fonts: 'Plus+Jakarta+Sans:wght@500;700;800', weight: 800, tracking: '-0.05em' },
  { family: 'Sora', fonts: 'Sora:wght@500;600;700', weight: 600, tracking: '-0.05em' },
  { family: 'Poppins', fonts: 'Poppins:wght@500;600;700', weight: 600, tracking: '-0.045em' },
  { family: 'Manrope', fonts: 'Manrope:wght@500;700;800', weight: 800, tracking: '-0.05em' },
  { family: 'Mona Sans', fonts: 'Mona+Sans:ital,wght@0,500;0,600;1,600', weight: 600, tracking: '-0.05em' },
];

export const defaultTheme: CaseStudy['theme'] = {
  paper: '#F4F1EA',
  ink: '#141414',
  accent: '#D9442B',
  deep: '#141414',
  onDeep: '#F4F1EA',
  soft: '#E8E3D8',
  display: { family: 'Inter Tight', weight: 500, tracking: '-0.05em' },
  fonts: 'Inter+Tight:ital,wght@0,500;0,600;1,500',
};
