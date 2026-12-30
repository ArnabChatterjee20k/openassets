import { FactoryIcon, FireIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Heat Source',
  description: 'The works that feeds the network: marks where the heat comes from on a map or status page.',
  tags: ['factory', 'heat source', 'plant', 'energy', 'waste heat'],
};

// Solid black by default; the whole set shares this schema and these variants.
export const schema = iconSchema({ primary: '#000000', accent: '#FFB000', surface: '#FFEDE0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#2E120B', accent: '#FF4D00' },
  tile: { container: 'rounded', fill: 'solid', surface: '#FF4D00', primary: '#FFEDE0', scale: 0.62 },
  'street-sign': { container: 'circle', fill: 'solid', surface: '#1A0A06', primary: '#FFB000', weight: 'bold', scale: 0.56 },
  live: { container: 'rounded', fill: 'solid', surface: '#FFEDE0', primary: '#1A0A06', accent: '#FFB000', badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={FactoryIcon} badgeGlyph={FireIcon} p={p} id="heat-source" />;
}
