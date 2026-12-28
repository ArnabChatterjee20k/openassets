import { GiftIcon, StarIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Gift Wrapping',
  description: 'Ribboned gift box, for the gift-wrap option in the cart and gift orders.',
  tags: ['gift', 'present', 'holiday', 'wrapping'],
};

// Default: a solid black glyph. Every icon in the set shares this schema and these variants.
export const schema = iconSchema({ primary: '#000000', accent: '#8FC1F5', surface: '#EAF2FF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0F4491', accent: '#8FC1F5' },
  blueprint: { container: 'rounded', fill: 'solid', surface: '#0F4491', primary: '#F7FAFF', weight: 'regular', scale: 0.7 },
  lamp: { container: 'circle', fill: 'solid', surface: '#FFD91A', primary: '#0F4491', accent: '#F7FAFF', weight: 'fill', shadow: true, scale: 0.65 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={GiftIcon} badgeGlyph={StarIcon} p={p} id="gift-wrapping" />;
}
