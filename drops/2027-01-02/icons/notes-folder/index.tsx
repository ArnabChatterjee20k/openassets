import { FolderOpenIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Notes Folder',
  description: 'Open the folder of plain files on your Mac.',
  tags: ['notes app', 'folder', 'files', 'markdown'],
};

// Default: a clean solid black glyph. Same schema and variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#7FB2FF', surface: '#EAF2FF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#0F3B8C', accent: '#7FB2FF' },
  tile: { container: 'rounded', fill: 'solid', surface: '#0F3B8C', primary: '#FFFFFF', scale: 0.6 },
  outline: { container: 'rounded', fill: 'outline', primary: '#0F3B8C', weight: 'regular', scale: 0.55 },
  dot: { container: 'squircle', fill: 'solid', surface: '#FFDD00', primary: '#0F3B8C', accent: '#FFFFFF', weight: 'bold', scale: 0.6 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={FolderOpenIcon} badgeGlyph={PlusIcon} p={p} id="notes-folder" />;
}
