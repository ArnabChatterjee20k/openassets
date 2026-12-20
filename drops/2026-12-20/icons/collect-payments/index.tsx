import { HandCoinsIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Collect Payments',
  description: 'Hand with coins, for collecting customer payments.',
  tags: ['collect', 'payments', 'income', 'finance'],
};

// Default: a clean solid black glyph. Same schema + variants across the Tola set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF7EB6', surface: '#F7DDEB' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#3A1F4A', accent: '#FF7EB6' },
  neon: { container: 'squircle', fill: 'solid', surface: '#3A1F4A', primary: '#FF7EB6', scale: 0.56 },
  sticker: { container: 'rounded', fill: 'solid', surface: '#F7DDEB', primary: '#3A1F4A', accent: '#4FD1C5', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={HandCoinsIcon} badgeGlyph={PlusIcon} p={p} id="collect-payments" />;
}
