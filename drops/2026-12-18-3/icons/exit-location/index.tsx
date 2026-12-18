import { GlobeHemisphereEastIcon, MapPinIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Exit Location',
  description: 'Globe for choosing the region an app exits from (Tokyo, Frankfurt…).',
  tags: ['globe', 'region', 'exit', 'location'],
};

// Default: a clean solid black glyph. Same schema + variants across the Waymark set.
export const schema = iconSchema({ primary: '#000000', accent: '#B5E550', surface: '#EAF2DC' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0E1A14', accent: '#6FBF3A' },
  tile: { container: 'squircle', fill: 'solid', surface: '#18291F', primary: '#B5E550', scale: 0.56 },
  neon: { container: 'rounded', fill: 'solid', surface: '#B5E550', primary: '#0E1A14', accent: '#FF9F43', weight: 'bold', badge: true, shadow: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={GlobeHemisphereEastIcon} badgeGlyph={MapPinIcon} p={p} id="exit-location" />;
}
