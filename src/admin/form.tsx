/**
 * Forms from descriptions. Every editor in the admin (projects, case-study blocks, sections,
 * settings) is a list of `Field`s rendered by <Fields>, so a new kind of content is a new list,
 * not a new screen. Values are plain JSON, edited immutably by path.
 */

import { useId, useState, type ReactNode } from 'react';
import type { Img } from '../cases/types';
import { mediaSrc, type Media } from './api';
import { pickMedia } from './MediaPicker';
import { ask } from './ui';

export type Field =
  | { k: string; label: string; type: 'text' | 'url' | 'color'; hint?: string; placeholder?: string; required?: boolean }
  | { k: string; label: string; type: 'textarea' | 'rich'; hint?: string; rows?: number; required?: boolean }
  | { k: string; label: string; type: 'number'; hint?: string; step?: number; min?: number; max?: number }
  | { k: string; label: string; type: 'bool'; hint?: string }
  | { k: string; label: string; type: 'select'; options: Array<[string, string]>; hint?: string; empty?: string }
  /** A list of words: string[] edited as chips. */
  | { k: string; label: string; type: 'tags'; hint?: string }
  /** string[] edited one per line. */
  | { k: string; label: string; type: 'lines'; hint?: string; rows?: number }
  /** [string, string][] edited as two columns. */
  | { k: string; label: string; type: 'pairs'; a: string; b: string; hint?: string }
  /** A file address: { kind } picks from the library. */
  | { k: string; label: string; type: 'src'; accept: 'image' | 'video'; hint?: string }
  /** { src, alt } */
  | { k: string; label: string; type: 'picture'; hint?: string }
  /** A responsive image (src/cases/types.ts Img): exported widths, size and alt text. */
  | { k: string; label: string; type: 'img'; hint?: string; frame?: boolean }
  | { k: string; label: string; type: 'imgs'; hint?: string; frame?: boolean }
  /** A list of records, each edited with `of`. */
  | { k: string; label: string; type: 'list'; of: Field[]; item: string; hint?: string; title?: (v: Record<string, unknown>, i: number) => string; make?: () => unknown }
  | { k: string; label: string; type: 'group'; of: Field[]; hint?: string; optional?: boolean }
  /** Anything else: a custom control. */
  | { k: string; label: string; type: 'custom'; render: (value: unknown, set: (v: unknown) => void) => ReactNode; hint?: string };

type Obj = Record<string, unknown>;

/** The value at a key, and a copy of `obj` with it replaced (or removed when undefined/empty). */
export const setIn = (obj: Obj, k: string, v: unknown): Obj => {
  const next = { ...obj };
  if (v === undefined || v === '' || (Array.isArray(v) && v.length === 0 && !(k in obj && Array.isArray(obj[k])))) delete next[k];
  else next[k] = v;
  return next;
};

export function Fields({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  return (
    <div className="ad-fields">
      {fields.map((f) => (
        <FieldView key={f.k} field={f} value={value?.[f.k]} onChange={(v) => onChange(setIn(value ?? {}, f.k, v))} />
      ))}
    </div>
  );
}

function Shell({ field, id, children, wide }: { field: Field; id?: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className="ad-field" data-wide={wide || undefined} data-type={field.type}>
      <label className="ad-field__label" htmlFor={id}>
        {field.label}
        {'required' in field && field.required && <span className="ad-req"> *</span>}
      </label>
      {children}
      {field.hint && <p className="ad-field__hint">{field.hint}</p>}
    </div>
  );
}

export function FieldView({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  switch (field.type) {
    case 'text':
    case 'url':
      return (
        <Shell field={field} id={id}>
          <input
            id={id}
            className="ad-input"
            type={field.type === 'url' ? 'url' : 'text'}
            value={(value as string) ?? ''}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
        </Shell>
      );
    case 'color':
      return (
        <Shell field={field} id={id}>
          <div className="ad-color">
            <input type="color" aria-label={`${field.label} picker`} value={/^#[0-9a-f]{6}$/i.test((value as string) ?? '') ? (value as string) : '#000000'} onChange={(e) => onChange(e.target.value.toUpperCase())} />
            <input id={id} className="ad-input" value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="#000000" />
          </div>
        </Shell>
      );
    case 'textarea':
    case 'rich':
      return (
        <Shell field={{ ...field, hint: field.hint ?? (field.type === 'rich' ? 'Wrap words in *asterisks* to set them in the accent colour.' : undefined) }} id={id} wide>
          <textarea id={id} className="ad-input" rows={field.rows ?? 3} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} />
        </Shell>
      );
    case 'number':
      return (
        <Shell field={field} id={id}>
          <input
            id={id}
            className="ad-input"
            type="number"
            step={field.step ?? 1}
            min={field.min}
            max={field.max}
            value={value === undefined || value === null ? '' : String(value)}
            onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
          />
        </Shell>
      );
    case 'bool':
      return (
        <div className="ad-field ad-field--bool">
          <label className="ad-switch">
            <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
            <span className="ad-switch__track" aria-hidden="true" />
            <span>{field.label}</span>
          </label>
          {field.hint && <p className="ad-field__hint">{field.hint}</p>}
        </div>
      );
    case 'select':
      return (
        <Shell field={field} id={id}>
          <select id={id} className="ad-input" value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value || undefined)}>
            {field.empty !== undefined && <option value="">{field.empty}</option>}
            {field.options.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Shell>
      );
    case 'tags':
      return (
        <Shell field={field} id={id} wide>
          <Tags id={id} value={(value as string[]) ?? []} onChange={onChange} />
        </Shell>
      );
    case 'lines':
      return (
        <Shell field={{ ...field, hint: field.hint ?? 'One per line.' }} id={id} wide>
          <textarea
            id={id}
            className="ad-input"
            rows={field.rows ?? Math.max(3, ((value as string[]) ?? []).length + 1)}
            value={((value as string[]) ?? []).join('\n')}
            onChange={(e) => onChange(e.target.value.split('\n'))}
            onBlur={(e) => onChange(e.target.value.split('\n').filter((l, i, all) => l.trim() || i < all.length - 1))}
          />
        </Shell>
      );
    case 'pairs':
      return (
        <Shell field={field} wide>
          <Pairs a={field.a} b={field.b} value={(value as Array<[string, string]>) ?? []} onChange={onChange} />
        </Shell>
      );
    case 'src':
      return (
        <Shell field={field} wide>
          <SrcPicker accept={field.accept} value={(value as string) ?? ''} onChange={onChange} />
        </Shell>
      );
    case 'picture':
      return (
        <Shell field={field} wide>
          <PicturePicker value={value as { src: string; alt: string } | undefined} onChange={onChange} />
        </Shell>
      );
    case 'img':
      return (
        <Shell field={field} wide>
          <ImgPicker value={value as Img | undefined} onChange={onChange} frame={field.frame} />
        </Shell>
      );
    case 'imgs':
      return (
        <Shell field={field} wide>
          <ImgList value={(value as Img[]) ?? []} onChange={onChange} frame={field.frame} />
        </Shell>
      );
    case 'list':
      return (
        <Shell field={field} wide>
          <ListEditor field={field} value={(value as Obj[]) ?? []} onChange={onChange} />
        </Shell>
      );
    case 'group': {
      const v = value as Obj | undefined;
      if (field.optional && !v) {
        return (
          <Shell field={field} wide>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => onChange({})}>
              Add {field.label.toLowerCase()}
            </button>
          </Shell>
        );
      }
      return (
        <fieldset className="ad-group" data-wide>
          <legend className="ad-field__label">{field.label}</legend>
          {field.hint && <p className="ad-field__hint">{field.hint}</p>}
          <Fields fields={field.of} value={v ?? {}} onChange={onChange} />
          {field.optional && (
            <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => onChange(undefined)}>
              Remove {field.label.toLowerCase()}
            </button>
          )}
        </fieldset>
      );
    }
    case 'custom':
      return (
        <Shell field={field} wide>
          {field.render(value, onChange)}
        </Shell>
      );
  }
}

function Tags({ id, value, onChange }: { id: string; value: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState('');
  const add = () => {
    const words = draft.split(',').map((w) => w.trim()).filter(Boolean);
    if (words.length) onChange([...value, ...words.filter((w) => !value.includes(w))]);
    setDraft('');
  };
  return (
    <div className="ad-tags">
      {value.map((t, i) => (
        <span key={t} className="ad-tag">
          {t}
          <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>
            ×
          </button>
        </span>
      ))}
      <input
        id={id}
        className="ad-tags__input"
        value={draft}
        placeholder="Type and press Enter"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            add();
          } else if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={add}
      />
    </div>
  );
}

function Pairs({ a, b, value, onChange }: { a: string; b: string; value: Array<[string, string]>; onChange: (v: Array<[string, string]>) => void }) {
  const set = (i: number, j: 0 | 1, v: string) => onChange(value.map((p, n) => (n === i ? ((j ? [p[0], v] : [v, p[1]]) as [string, string]) : p)));
  return (
    <div className="ad-pairs">
      {value.map((p, i) => (
        <div key={i} className="ad-pairs__row">
          <input className="ad-input" aria-label={a} placeholder={a} value={p[0]} onChange={(e) => set(i, 0, e.target.value)} />
          <input className="ad-input" aria-label={b} placeholder={b} value={p[1]} onChange={(e) => set(i, 1, e.target.value)} />
          <Mover i={i} n={value.length} onMove={(to) => onChange(move(value, i, to))} onRemove={() => onChange(value.filter((_, n) => n !== i))} />
        </div>
      ))}
      <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => onChange([...value, ['', '']])}>
        + Add a row
      </button>
    </div>
  );
}

export const move = <T,>(list: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

export function Mover({ i, n, onMove, onRemove, onDuplicate }: { i: number; n: number; onMove: (to: number) => void; onRemove?: () => void; onDuplicate?: () => void }) {
  return (
    <span className="ad-mover">
      <button type="button" className="ad-icon-btn" aria-label="Move up" disabled={i === 0} onClick={() => onMove(i - 1)}>
        ↑
      </button>
      <button type="button" className="ad-icon-btn" aria-label="Move down" disabled={i === n - 1} onClick={() => onMove(i + 1)}>
        ↓
      </button>
      {onDuplicate && (
        <button type="button" className="ad-icon-btn" aria-label="Duplicate" onClick={onDuplicate}>
          ⧉
        </button>
      )}
      {onRemove && (
        <button type="button" className="ad-icon-btn ad-icon-btn--danger" aria-label="Remove" onClick={onRemove}>
          ×
        </button>
      )}
    </span>
  );
}

function ListEditor({ field, value, onChange }: { field: Extract<Field, { type: 'list' }>; value: Obj[]; onChange: (v: Obj[]) => void }) {
  const [open, setOpen] = useState<number | null>(value.length === 1 ? 0 : null);
  return (
    <div className="ad-list">
      {value.map((item, i) => (
        <div key={i} className="ad-list__item" data-open={open === i || undefined}>
          <div className="ad-list__head">
            <button type="button" className="ad-list__toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span className="ad-list__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="ad-list__title">{field.title?.(item, i) || `${field.item} ${i + 1}`}</span>
            </button>
            <Mover
              i={i}
              n={value.length}
              onMove={(to) => {
                onChange(move(value, i, to));
                setOpen(to);
              }}
              onDuplicate={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}
              onRemove={async () => {
                if (await ask({ title: `Remove this ${field.item.toLowerCase()}?`, confirm: 'Remove', danger: true })) onChange(value.filter((_, n) => n !== i));
              }}
            />
          </div>
          {open === i && (
            <div className="ad-list__body">
              <Fields fields={field.of} value={item} onChange={(v) => onChange(value.map((x, n) => (n === i ? v : x)))} />
            </div>
          )}
        </div>
      ))}
      <button
        type="button"
        className="ad-btn ad-btn--ghost ad-btn--small"
        onClick={() => {
          onChange([...value, (field.make?.() as Obj) ?? {}]);
          setOpen(value.length);
        }}
      >
        + Add {field.item.toLowerCase()}
      </button>
    </div>
  );
}

/* -------------------------------------------------------------- pictures */

const fileOf = (src: string) => src.split('/').pop() ?? src;

export function Thumb({ src, video }: { src?: string; video?: boolean }) {
  if (!src) return <span className="ad-thumb ad-thumb--empty" aria-hidden="true" />;
  return video ? <video className="ad-thumb" src={src} muted preload="metadata" /> : <img className="ad-thumb" src={src} alt="" loading="lazy" />;
}

function SrcPicker({ accept, value, onChange }: { accept: 'image' | 'video'; value: string; onChange: (v: string | undefined) => void }) {
  return (
    <div className="ad-pick">
      <Thumb src={value} video={accept === 'video'} />
      <div className="ad-pick__info">
        <input className="ad-input" value={value} placeholder="/media/… or https://…" onChange={(e) => onChange(e.target.value)} aria-label="File address" />
        <div className="ad-pick__actions">
          <button type="button" className="ad-btn ad-btn--small" onClick={async () => { const m = await pickMedia(accept); if (m) onChange(mediaSrc(m)); }}>
            Choose from library
          </button>
          {value && (
            <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => onChange(undefined)}>
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function PicturePicker({ value, onChange }: { value?: { src: string; alt: string }; onChange: (v: unknown) => void }) {
  return (
    <div className="ad-pick">
      <Thumb src={value?.src} />
      <div className="ad-pick__info">
        <p className="ad-pick__file">{value?.src ? fileOf(value.src) : 'No picture'}</p>
        <textarea className="ad-input" rows={2} placeholder="Describe the picture for people who can’t see it" aria-label="Alt text" value={value?.alt ?? ''} onChange={(e) => onChange({ src: value?.src ?? '', alt: e.target.value })} />
        <div className="ad-pick__actions">
          <button type="button" className="ad-btn ad-btn--small" onClick={async () => { const m = await pickMedia('image'); if (m) onChange({ src: mediaSrc(m), alt: value?.alt || m.alt }); }}>
            {value?.src ? 'Change' : 'Choose'} picture
          </button>
          {value?.src && (
            <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => onChange(undefined)}>
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** A library image as an Img (needs exported widths). */
export const toImg = (m: Media, alt?: string): Img => {
  const w = Math.max(...m.widths);
  // w × h is the largest export (src/cases/types.ts), in the original's proportions.
  return { base: m.url, widths: [...m.widths].sort((a, b) => a - b), w, h: m.height && m.width ? Math.round((m.height * w) / m.width) : 0, alt: alt || m.alt };
};

const imgSrc = (i?: Img) => (i ? `${i.base}-${Math.min(...i.widths)}.webp` : undefined);

function ImgPicker({ value, onChange, frame }: { value?: Img; onChange: (v: unknown) => void; frame?: boolean }) {
  return (
    <div className="ad-pick">
      <Thumb src={imgSrc(value)} />
      <div className="ad-pick__info">
        <p className="ad-pick__file">{value ? `${fileOf(value.base)} · ${value.w}×${value.h}` : 'No picture'}</p>
        {value && (
          <>
            <textarea className="ad-input" rows={2} placeholder="Describe the picture for people who can’t see it" aria-label="Alt text" value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
            <div className="ad-pick__row">
              {frame && (
                <select className="ad-input" aria-label="Frame" value={value.frame ?? ''} onChange={(e) => onChange({ ...value, frame: (e.target.value || undefined) as Img['frame'] })}>
                  <option value="">No frame (it already has a device, or none is needed)</option>
                  <option value="phone">Phone frame (a raw phone screenshot)</option>
                  <option value="browser">Browser frame (a raw website screenshot)</option>
                </select>
              )}
              <label className="ad-check">
                <input type="checkbox" checked={!!value.photo} onChange={(e) => onChange({ ...value, photo: e.target.checked || undefined })} />
                Photograph (may be cropped and moved as you scroll)
              </label>
            </div>
          </>
        )}
        <div className="ad-pick__actions">
          <button type="button" className="ad-btn ad-btn--small" onClick={async () => { const m = await pickMedia('image', true); if (m) onChange({ ...toImg(m, value?.alt), ...(value?.frame ? { frame: value.frame } : {}), ...(value?.photo ? { photo: true } : {}) }); }}>
            {value ? 'Change' : 'Choose'} picture
          </button>
          {value && (
            <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => onChange(undefined)}>
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ImgList({ value, onChange, frame }: { value: Img[]; onChange: (v: Img[]) => void; frame?: boolean }) {
  return (
    <div className="ad-imgs">
      {value.map((img, i) => (
        <div key={img.base + i} className="ad-imgs__item">
          <ImgPicker value={img} frame={frame} onChange={(v) => onChange(v ? value.map((x, n) => (n === i ? (v as Img) : x)) : value.filter((_, n) => n !== i))} />
          <Mover i={i} n={value.length} onMove={(to) => onChange(move(value, i, to))} onRemove={() => onChange(value.filter((_, n) => n !== i))} />
        </div>
      ))}
      <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={async () => { const m = await pickMedia('image', true); if (m) onChange([...value, toImg(m)]); }}>
        + Add picture
      </button>
    </div>
  );
}
