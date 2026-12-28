import { ChatTeardropTextIcon, PlantIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Reader Replies',
  description: 'Speech bubble with lines, for replies readers send back to an issue.',
  tags: ['reply', 'comment', 'feedback', 'community'],
};

// Default: a solid black glyph. Every icon in the set shares this schema and these variants.
export const schema = iconSchema({ primary: '#000000', accent: '#6A8D3A', surface: '#DCE3CC' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1E2A1A', accent: '#6A8D3A' },
  tile: { container: 'squircle', fill: 'solid', surface: '#34502A', primary: '#EEF1E6', scale: 0.56 },
  scarlet: { container: 'rounded', fill: 'solid', surface: '#F0785A', primary: '#1E2A1A', accent: '#EEF1E6', weight: 'bold', shadow: true, scale: 0.6 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ChatTeardropTextIcon} badgeGlyph={PlantIcon} p={p} id="reader-replies" />;
}
