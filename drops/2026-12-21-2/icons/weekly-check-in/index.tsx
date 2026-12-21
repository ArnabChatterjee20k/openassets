import { CalendarCheckIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Weekly Check-in',
  description: 'Your scheduled weekly scan day.',
  tags: ['calendar', 'schedule', 'check-in', 'fitness'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Plinth set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF5C8A', surface: '#FFE45C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', accent: '#5C8AFF' },
  tile: { container: 'rounded', fill: 'solid', surface: '#FFE45C', primary: '#000000', weight: 'fill', scale: 0.6 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FF5C8A', primary: '#000000', accent: '#00D1A0', weight: 'fill', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CalendarCheckIcon} badgeGlyph={PlusIcon} p={p} id="weekly-check-in" />;
}
