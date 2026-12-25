import { BellRingingIcon, StarIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Drop Reminder',
  description: 'A ringing bell, for "remind me when it is out" and release-day notifications.',
  tags: ['music', 'bell', 'reminder', 'notification', 'release'],
};

// Same schema and variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#C8553D', surface: '#F1E4D3' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#3B1F14', accent: '#C8553D' },
  tile: { container: 'squircle', fill: 'solid', surface: '#C8553D', primary: '#F1E4D3', scale: 0.66 },
  glaze: { container: 'circle', fill: 'solid', surface: '#4F6D58', primary: '#F1E4D3', accent: '#F2A541', scale: 0.62 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={BellRingingIcon} badgeGlyph={StarIcon} p={p} id="drop-reminder" />;
}
