import { BulldozerIcon, BroadcastIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Groomer Live',
  description: 'Where the snow groomer is right now, for the live map and the status bar.',
  tags: ['groomer', 'snowcat', 'live', 'tracking', 'machine'],
};

// Solid black by default; the whole set shares this schema and these variants.
export const schema = iconSchema({ primary: '#000000', accent: '#A7C4D4', surface: '#E9EEF1' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#17242E', accent: '#2F6F8F' },
  tile: { container: 'squircle', fill: 'solid', surface: '#2F6F8F', primary: '#E9EEF1', scale: 0.58 },
  'trail-marker': { container: 'circle', fill: 'solid', surface: '#E4572E', primary: '#FFF6F0', weight: 'bold', scale: 0.56 },
  live: { container: 'squircle', fill: 'solid', surface: '#D3DDE3', primary: '#17242E', accent: '#F2795A', badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={BulldozerIcon} badgeGlyph={BroadcastIcon} p={p} id="groomer-live" />;
}
