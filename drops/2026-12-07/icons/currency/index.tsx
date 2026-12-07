import { CurrencyCircleDollarIcon, ArrowsClockwiseIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Currency',
  description: 'Live currency rates and money lines ("€240 in USD").',
  tags: ['currency', 'money', 'exchange', 'rates'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Sumline set.
export const schema = iconSchema({ primary: '#000000', accent: '#B026FF', surface: '#FBEFFF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#24003D', accent: '#B026FF' },
  tile: { container: 'squircle', fill: 'solid', surface: '#24003D', primary: '#FF2E88', accent: '#B026FF', weight: 'bold', scale: 0.56 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFD600', primary: '#12001F', accent: '#FF2E88', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CurrencyCircleDollarIcon} badgeGlyph={ArrowsClockwiseIcon} p={p} id="currency" />;
}
