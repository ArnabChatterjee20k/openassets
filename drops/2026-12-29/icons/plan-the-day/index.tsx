import { CalendarCheckIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Plan the Day',
  description: 'Picks tomorrow’s three things from the calendar.',
  tags: ['calendar', 'plan', 'schedule', 'date'],
};

// Solid black by default; every icon in the set shares these defaults and variants.
export const schema = iconSchema({ primary: '#000000', accent: '#FF4F6D', surface: '#FFD3C2' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#3D0E2A', accent: '#FF4F6D' },
  tile: { container: 'squircle', fill: 'solid', surface: '#FF4F6D', primary: '#FFEDE1', scale: 0.7 },
  blackcurrant: { container: 'circle', fill: 'solid', surface: '#7B2CBF', primary: '#FFB627', scale: 0.65 },
  'price-board': { container: 'rounded', fill: 'solid', surface: '#FFB627', primary: '#3D0E2A', accent: '#FF4F6D', weight: 'bold', shadow: true, scale: 0.7 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CalendarCheckIcon} badgeGlyph={PlusIcon} p={p} id="plan-the-day" />;
}
