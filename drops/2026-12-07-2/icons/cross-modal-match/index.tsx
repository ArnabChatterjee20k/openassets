import { IntersectIcon, CheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Cross-modal Match',
  description: 'Cross-modal match: an image and a sentence that land in the same spot.',
  tags: ['match', 'similarity', 'embedding', 'multimodal'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Magpie set.
export const schema = iconSchema({ primary: '#000000', accent: '#D9381E', surface: '#F2EBDD' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#111111', accent: '#1D4E9E' },
  bauhaus: { container: 'circle', fill: 'solid', surface: '#D9381E', primary: '#F2EBDD', weight: 'bold', scale: 0.58 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#F2B90F', primary: '#111111', accent: '#F2EBDD', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={IntersectIcon} badgeGlyph={CheckIcon} p={p} id="cross-modal-match" />;
}
