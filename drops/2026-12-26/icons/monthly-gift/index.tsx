import { CalendarHeartIcon, RepeatIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Monthly Gift',
  description: 'A calendar page with a heart, for the "give monthly" switch, renewal dates and recurring gift settings.',
  tags: ['monthly', 'recurring', 'calendar', 'subscription', 'gift', 'charity'],
};

// Same schema and variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#4E8A5B', surface: '#EAF2DC' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#18291F', accent: '#4E8A5B' },
  tile: { container: 'squircle', fill: 'solid', surface: '#0E1A14', primary: '#B5E550', scale: 0.7 },
  lantern: { container: 'circle', fill: 'solid', surface: '#FF9F43', primary: '#18291F', accent: '#EAF2DC', scale: 0.7 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CalendarHeartIcon} badgeGlyph={RepeatIcon} p={p} id="monthly-gift" />;
}
