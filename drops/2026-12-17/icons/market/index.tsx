import { StorefrontIcon, ArrowsLeftRightIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Market',
  description: 'Market stalls where agents list and swap goods.',
  tags: ['market', 'shop', 'store', 'listings'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Frostvale set.
export const schema = iconSchema({ primary: '#000000', accent: '#A7C4D4', surface: '#E9EEF1' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#17242E', accent: '#2F6F8F' },
  tile: { container: 'squircle', fill: 'solid', surface: '#2F6F8F', primary: '#E9EEF1', scale: 0.56 },
  frost: { container: 'rounded', fill: 'gradient', surface: '#E9EEF1', accent: '#A7C4D4', primary: '#17242E', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={StorefrontIcon} badgeGlyph={ArrowsLeftRightIcon} p={p} id="market" />;
}
