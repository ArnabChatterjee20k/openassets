import { CoffeeIcon, SparkleIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Morning Digest',
  description: 'Coffee cup: every newsletter rolled into one 8 am digest you read with your coffee.',
  tags: ['digest', 'newsletter', 'morning', 'summary'],
};

// Default: a clean solid black glyph. Same schema + variants across the Kempt set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF6F91', surface: '#FFE3D3' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1A1A2E', accent: '#FF6F91' },
  memphis: { container: 'squircle', fill: 'solid', surface: '#FF6F91', primary: '#1A1A2E', accent: '#1A1A2E', shadow: true, scale: 0.62 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFC93C', primary: '#1A1A2E', accent: '#00B3A4', weight: 'bold', shadow: true, badge: true, scale: 0.6 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CoffeeIcon} badgeGlyph={SparkleIcon} p={p} id="daily-digest" />;
}
