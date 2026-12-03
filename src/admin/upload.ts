/**
 * Uploads into the media library. Photographs (JPEG, PNG, WebP) are exported in the browser at the
 * widths the site uses everywhere (<name>-800.webp … -2600.webp, never upscaled), so an upload works
 * in every place a bundled image does. GIF and SVG are kept as they are; SVG is only ever shown
 * through <img>, where it can't run scripts. Videos are uploaded as they are, with a poster taken
 * from their first frame.
 */

import { publicUrl, type Media } from './api';
import { MEDIA_BUCKET, sb } from './supabase';

export const WIDTHS = [800, 1400, 2000, 2600];
export const MAX_BYTES = 50 * 1024 * 1024;

const RASTER = ['image/jpeg', 'image/png', 'image/webp'];
const AS_IS = ['image/gif', 'image/svg+xml'];
const VIDEO = ['video/mp4', 'video/webm', 'video/quicktime'];
export const ACCEPT = [...RASTER, ...AS_IS, ...VIDEO].join(',');

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60) || 'file';

const ext = (name: string) => name.split('.').pop()?.toLowerCase() ?? '';

export function checkFile(file: File): string | null {
  if (![...RASTER, ...AS_IS, ...VIDEO].includes(file.type)) return `${file.name}: this kind of file isn’t supported (JPG, PNG, WebP, GIF, SVG, MP4, WebM, MOV).`;
  if (file.size > MAX_BYTES) return `${file.name}: larger than 50 MB. Compress it first (for video, H.264 at 1080p is plenty).`;
  return null;
}

async function put(path: string, body: Blob, contentType: string) {
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, body, { contentType, upsert: true, cacheControl: '60' });
  if (error) throw new Error(error.message);
}

async function toWebp(bitmap: ImageBitmap, width: number): Promise<Blob> {
  const height = Math.round((bitmap.height * width) / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode the image.'))), 'image/webp', 0.82));
}

/** Exports a photograph at each width under `base`; returns the widths and the bytes written. */
async function exportImage(file: Blob, base: string, widths?: number[]) {
  const bitmap = await createImageBitmap(file);
  let list = widths;
  if (!list) {
    // The standard widths up to the original's, and the original's own width when it falls between
    // two of them, so a 1,800px photo isn't capped at 1,400.
    list = WIDTHS.filter((w) => w <= bitmap.width);
    const top = list.at(-1) ?? 0;
    if (bitmap.width < WIDTHS.at(-1)! && bitmap.width - top > 200) list.push(bitmap.width);
  }
  let bytes = 0;
  for (const w of list) {
    const blob = await toWebp(bitmap, w);
    bytes += blob.size;
    await put(`${base}-${w}.webp`, blob, 'image/webp');
  }
  const size = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return { widths: list, bytes, ...size };
}

function imageSize(file: Blob) {
  return new Promise<{ width: number; height: number }>((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = url;
  });
}

/** A video's size and duration, and its first frame as a WebP poster. */
function videoInfo(file: Blob) {
  return new Promise<{ width: number; height: number; duration: number; poster: Blob | null }>((resolve) => {
    const v = document.createElement('video');
    const url = URL.createObjectURL(file);
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    const done = (poster: Blob | null) => {
      resolve({ width: v.videoWidth, height: v.videoHeight, duration: v.duration || 0, poster });
      URL.revokeObjectURL(url);
    };
    v.onloadeddata = () => {
      v.currentTime = Math.min(0.1, v.duration || 0);
    };
    v.onseeked = () => {
      const c = document.createElement('canvas');
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      c.getContext('2d')!.drawImage(v, 0, 0);
      c.toBlob((b) => done(b), 'image/webp', 0.8);
    };
    v.onerror = () => done(null);
    v.src = url;
  });
}

/** Uploads one file into `folder` and adds it to the library. */
export async function uploadFile(file: File, folder: string): Promise<Media> {
  const problem = checkFile(file);
  if (problem) throw new Error(problem);
  const id = crypto.randomUUID().slice(0, 8);
  const name = file.name.replace(/\.[^.]+$/, '');
  const dir = `uploads/${folder ? `${slug(folder)}/` : ''}${id}`;
  const base = `${dir}/${slug(name)}`;
  let row: Record<string, unknown>;

  if (RASTER.includes(file.type)) {
    const out = await exportImage(file, base);
    row = { url: publicUrl(base), storage_path: base, kind: 'image', mime: 'image/webp', bytes: out.bytes, width: out.width, height: out.height, widths: out.widths };
  } else if (AS_IS.includes(file.type)) {
    const path = `${base}.${ext(file.name)}`;
    await put(path, file, file.type);
    const size = await imageSize(file);
    row = { url: publicUrl(path), storage_path: path, kind: 'image', mime: file.type, bytes: file.size, ...size, widths: [] };
  } else {
    const path = `${base}.${ext(file.name)}`;
    await put(path, file, file.type);
    const info = await videoInfo(file);
    let poster: string | undefined;
    if (info.poster) {
      await put(`${base}-poster.webp`, info.poster, 'image/webp');
      poster = publicUrl(`${base}-poster.webp`);
    }
    row = {
      url: publicUrl(path),
      storage_path: path,
      kind: 'video',
      mime: file.type,
      bytes: file.size,
      width: info.width,
      height: info.height,
      widths: [],
      video: { autoplay: true, muted: false, loop: false, fit: 'contain', poster, duration: Math.round(info.duration) },
    };
  }

  const { data, error } = await sb
    .from('media')
    .insert({ ...row, folder, name, alt: '' })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as Media;
}

/**
 * Replaces an uploaded file in place: same addresses, so every page using it shows the new one
 * (within a minute, as caches expire). Photos are re-exported at the same widths.
 */
export async function replaceFile(m: Media, file: File): Promise<Media> {
  if (m.builtin || !m.storage_path) throw new Error('This file ships with the site; upload a new one and swap it in instead.');
  const problem = checkFile(file);
  if (problem) throw new Error(problem);
  let patch: Record<string, unknown>;
  if (m.widths.length) {
    if (!RASTER.includes(file.type)) throw new Error('Replace a photograph with a JPG, PNG or WebP.');
    const out = await exportImage(file, m.storage_path, m.widths);
    patch = { bytes: out.bytes, width: out.width, height: out.height };
  } else {
    if (m.kind === 'video' ? !VIDEO.includes(file.type) : !AS_IS.includes(file.type)) {
      throw new Error(m.kind === 'video' ? 'Replace a video with a video.' : 'Replace it with a file of the same kind.');
    }
    await put(m.storage_path, file, m.mime ?? file.type);
    patch = { bytes: file.size, ...(m.kind === 'video' ? await videoInfo(file).then(({ width, height }) => ({ width, height })) : await imageSize(file)) };
  }
  const { data, error } = await sb
    .from('media')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', m.id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as Media;
}
