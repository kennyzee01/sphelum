/** Getting a section or settings entry, created from the site's bundled content if the CMS lacks it. */

import type { EntryType } from '../cms/docs';
import { createEntry, getEntry, type Entry } from './api';

export async function bundledDefault(type: EntryType, key: string): Promise<unknown> {
  const { bundledEntries } = await import('../cms/bundled');
  return (await bundledEntries()).find((e) => e.type === type && e.key === key)?.data;
}

export async function ensureEntry<T>(type: 'section' | 'settings', key: string): Promise<Entry<T>> {
  const found = await getEntry<T>(type, key);
  if (found) return found;
  const data = await bundledDefault(type, key);
  return createEntry<T>(type, key, (data ?? {}) as T);
}
