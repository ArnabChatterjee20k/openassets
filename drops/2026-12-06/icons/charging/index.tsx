import { BatteryChargingIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Charging',
  description: 'Battery charging: the clock wakes up when the phone is plugged in.',
  tags: ['battery', 'charging', 'power', 'dock'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Lull settings set.
export const schema = iconSchema({ primary: '#000000', accent: '#E3173E', surface: '#FFE8E0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#2A0A10', accent: '#E3173E' },
  led: { container: 'squircle', fill: 'solid', surface: '#2A0A10', primary: '#E3173E', weight: 'bold', scale: 0.6 },
  linen: { container: 'rounded', fill: 'solid', surface: '#FFE8E0', primary: '#3F1019', accent: '#E3173E', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={BatteryChargingIcon} badgeGlyph={PlusIcon} p={p} id="charging" />;
}
