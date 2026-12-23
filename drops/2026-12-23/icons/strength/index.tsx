import { BarbellIcon, LightningIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Strength',
  description: 'Barbell for strength sessions and weight logging.',
  tags: ['fitness', 'gym', 'strength', 'weights'],
};

// Default: a clean solid black glyph. Same schema + variants across the Fjell set.
export const schema = iconSchema({ primary: '#000000', accent: '#A7C4D4', surface: '#E9EEF1' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#17242E', accent: '#2F6F8F' },
  frost: { container: 'squircle', fill: 'solid', surface: '#D3DDE3', primary: '#2F6F8F', scale: 0.6 },
  ember: { container: 'circle', fill: 'solid', surface: '#17242E', primary: '#E9EEF1', accent: '#E4572E', badge: true, scale: 0.54 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={BarbellIcon} badgeGlyph={LightningIcon} p={p} id="strength" />;
}
