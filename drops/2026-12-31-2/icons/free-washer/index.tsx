import { WashingMachineIcon, CheckFatIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Free Washer',
  description: 'A front-loading washer, for the list of machines that are free right now.',
  tags: ['washer', 'washing machine', 'laundry', 'launderette', 'available'],
};

// Solid black by default; the whole set shares this schema and these variants.
export const schema = iconSchema({ primary: '#000000', accent: '#F49CBB', surface: '#E9E3F5' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#231942', accent: '#5E4AE3' },
  tile: { container: 'squircle', fill: 'solid', surface: '#5E4AE3', primary: '#F7F3FF', scale: 0.58 },
  porthole: { container: 'circle', fill: 'outline', primary: '#231942', weight: 'bold', scale: 0.65 },
  'shop-sign': { container: 'rounded', fill: 'solid', surface: '#F49CBB', primary: '#231942', accent: '#2EC4B6', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={WashingMachineIcon} badgeGlyph={CheckFatIcon} p={p} id="free-washer" />;
}
