import { CalendarCheckIcon, CheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Schedule',
  description: 'Calendar with a check for scheduled sends and publishing cadence.',
  tags: ['newsletter', 'schedule', 'calendar', 'publish'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Dovecote set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF8E5E', surface: '#FFE9D6' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#2B1B2E', accent: '#FF8E5E' },
  tile: { container: 'squircle', fill: 'solid', surface: '#2B1B2E', primary: '#FF8E5E', scale: 0.56 },
  postmark: { container: 'circle', fill: 'outline', primary: '#E5487A', weight: 'bold', scale: 0.5 },
  stamp: { container: 'rounded', fill: 'solid', surface: '#FFE9D6', primary: '#2B1B2E', accent: '#E5487A', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CalendarCheckIcon} badgeGlyph={CheckIcon} p={p} id="schedule" />;
}
