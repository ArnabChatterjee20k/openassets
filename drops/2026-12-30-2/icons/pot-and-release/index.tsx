import { ArrowUpIcon, JarIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Pot and Release',
  description: 'Reminds you to let everything go before you pack up.',
  tags: ['jar', 'pot', 'release', 'care'],
};

// Solid black by default; every icon in the set shares these defaults and variants.
export const schema = iconSchema({ primary: '#000000', accent: '#B9E35A', surface: '#EEF2DE' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1A2C21', accent: '#7DB02C' },
  tile: { container: 'squircle', fill: 'solid', surface: '#0C1712', primary: '#B9E35A', scale: 0.66 },
  couture: { container: 'circle', fill: 'outline', weight: 'light', primary: '#1A2C21', scale: 0.6 },
  lamplit: { container: 'circle', fill: 'solid', surface: '#FF9F43', primary: '#0C1712', scale: 0.64 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={JarIcon} badgeGlyph={ArrowUpIcon} p={p} id="pot-and-release" />;
}
