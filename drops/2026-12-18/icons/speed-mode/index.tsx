import { LightningIcon, TimerIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: '10× Mode',
  description: 'Fast mode: multi-app chores done ten times faster.',
  tags: ['speed', 'fast', 'lightning', 'boost'],
};

// Default: a clean solid black glyph. Same schema + variants across the Sotto set.
export const schema = iconSchema({ primary: '#000000', accent: '#F49CBB', surface: '#E9E3F5' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#231942', accent: '#5E4AE3' },
  tile: { container: 'squircle', fill: 'solid', surface: '#D6CCEC', primary: '#5E4AE3', scale: 0.56 },
  editorial: { container: 'circle', fill: 'gradient', surface: '#E9E3F5', accent: '#F49CBB', primary: '#231942', weight: 'regular', badge: true, scale: 0.54 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={LightningIcon} badgeGlyph={TimerIcon} p={p} id="speed-mode" />;
}
