import { CheckIcon, ClockCountdownIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'ETA',
  description: 'A countdown clock for estimated delivery times and kitchen prep timers.',
  tags: ['eta', 'time', 'clock', 'countdown', 'delivery'],
};

// Default: a clean solid black glyph. Same schema + variants across the Brasa set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF4D00', surface: '#FFEDE0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#1A0A06', accent: '#FF4D00' },
  ember: { container: 'squircle', fill: 'solid', surface: '#1A0A06', primary: '#FF4D00', scale: 0.56 },
  yolk: { container: 'circle', fill: 'gradient', surface: '#FFB000', accent: '#FF4D00', primary: '#1A0A06', scale: 0.54 },
  diner: { container: 'rounded', fill: 'solid', surface: '#FFEDE0', primary: '#2E120B', accent: '#FF2E63', weight: 'bold', shadow: true, badge: true, scale: 0.5 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ClockCountdownIcon} badgeGlyph={CheckIcon} p={p} id="clock-countdown" />;
}
