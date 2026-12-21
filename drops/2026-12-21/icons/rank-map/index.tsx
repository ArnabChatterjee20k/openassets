import { MapTrifoldIcon, MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Rank Map',
  description: 'The rank heatmap view: a map of search-point positions.',
  tags: ['map', 'heatmap', 'scan', 'local seo'],
};

// Default: a clean solid black glyph (recolour in the editor). Same schema + variants across the Rankfront set.
export const schema = iconSchema({ primary: '#000000', accent: '#3FA7A0', surface: '#EAF4EF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0D1B1E', accent: '#3FA7A0' },
  tile: { container: 'squircle', fill: 'solid', surface: '#0D1B1E', primary: '#D4FF3A', scale: 0.56 },
  radar: { container: 'circle', fill: 'solid', surface: '#16302F', primary: '#EAF4EF', accent: '#FF5A36', weight: 'bold', badge: true, scale: 0.54 },
  print: { container: 'rounded', fill: 'solid', surface: '#D4FF3A', primary: '#0D1B1E', accent: '#0D1B1E', shadow: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={MapTrifoldIcon} badgeGlyph={MagnifyingGlassIcon} p={p} id="rank-map" />;
}
