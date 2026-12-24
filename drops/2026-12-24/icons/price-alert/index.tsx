import { BellRingingIcon, HeartIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Price Alert',
  description: 'Ringing bell icon for fare-drop alerts and trip notifications.',
  tags: ['travel', 'price alert', 'notification', 'bell'],
};

// Same schema and variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#E9B44C', surface: '#F4E9D8' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#2E2A24', accent: '#D96C3D' },
  tile: { container: 'squircle', fill: 'solid', surface: '#D96C3D', primary: '#F4E9D8', scale: 0.58 },
  pool: { container: 'circle', fill: 'solid', surface: '#2C7873', primary: '#F4E9D8', scale: 0.56 },
  saved: { container: 'rounded', fill: 'solid', surface: '#F4E9D8', primary: '#2E2A24', accent: '#E9B44C', shadow: true, badge: true, scale: 0.5 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={BellRingingIcon} badgeGlyph={HeartIcon} p={p} id="price-alert" />;
}
