import { ScrewdriverIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Frame Repairs',
  description: 'Books a repair: loose screws, bent arms, new nose pads.',
  tags: ['screwdriver', 'repair', 'service', 'adjust', 'optician'],
};

// Solid black by default; every icon in the set shares these defaults and variants.
export const schema = iconSchema({ primary: '#000000', accent: '#E3000F', surface: '#E6E6E1' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0A0A0A', accent: '#E3000F' },
  tile: { container: 'rounded', fill: 'solid', surface: '#E3000F', primary: '#F5F5F0', scale: 0.7 },
  lens: { container: 'circle', fill: 'outline', primary: '#0A0A0A', weight: 'regular', scale: 0.6 },
  night: { container: 'circle', fill: 'solid', surface: '#0A0A0A', primary: '#F5F5F0', scale: 0.65 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ScrewdriverIcon} badgeGlyph={PlusIcon} p={p} id="frame-repairs" />;
}
