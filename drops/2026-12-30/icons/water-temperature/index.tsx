import { CheckIcon, ThermometerHotIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Water Temperature',
  description: 'Live pool temperature on the home screen.',
  tags: ['temperature', 'water', 'heated pool', 'thermometer'],
};

// Solid black by default; every icon in the set shares these defaults and variants.
export const schema = iconSchema({ primary: '#000000', accent: '#2EF2C4', surface: '#E6FFFA' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#021B26', accent: '#1B9FA6' },
  tile: { container: 'rounded', fill: 'solid', surface: '#021B26', primary: '#2EF2C4', scale: 0.7 },
  slab: { container: 'rounded', fill: 'solid', surface: '#2EF2C4', primary: '#021B26', shadow: true, scale: 0.72 },
  cap: { container: 'circle', fill: 'solid', surface: '#FF7A59', primary: '#021B26', scale: 0.65 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ThermometerHotIcon} badgeGlyph={CheckIcon} p={p} id="water-temperature" />;
}
