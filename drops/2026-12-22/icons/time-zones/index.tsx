import { GlobeHemisphereWestIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Time Zones',
  description: 'Teammates across time zones and working hours.',
  tags: ['timezone', 'remote', 'global', 'hours'],
};

// Default: a clean solid black glyph (pick any colour in the editor).
// Same schema + variants across the Overlap set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF48B0', surface: '#F4EFE6' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1F2A6B', accent: '#FF48B0' },
  tile: { container: 'squircle', fill: 'solid', surface: '#FF48B0', primary: '#1F2A6B', scale: 0.56 },
  riso: { container: 'rounded', fill: 'solid', surface: '#FFE800', primary: '#1F2A6B', accent: '#FF48B0', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={GlobeHemisphereWestIcon} badgeGlyph={PlusIcon} p={p} id="time-zones" />;
}
