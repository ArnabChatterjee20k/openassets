import { CheckCircleIcon, HardDrivesIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Bare-Metal Host',
  description: 'A bare-metal server in your fleet, with no container runtime.',
  tags: ['server', 'host', 'bare metal', 'infrastructure'],
};

// Default: a clean solid black glyph. Same schema + variants across the Punt set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF48B0', surface: '#F4EFE6' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1F2A6B', accent: '#FF48B0' },
  'riso tile': { container: 'rounded', fill: 'solid', surface: '#FF48B0', primary: '#1F2A6B', scale: 0.62 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFE800', primary: '#1F2A6B', accent: '#0078BF', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={HardDrivesIcon} badgeGlyph={CheckCircleIcon} p={p} id="bare-metal-host" />;
}
