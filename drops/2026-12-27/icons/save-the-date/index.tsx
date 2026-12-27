import { CalendarHeartIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Save the Date',
  description: 'Calendar with a heart. Adds the wedding day to a guest\'s calendar.',
  tags: ['wedding', 'calendar', 'date', 'save the date', 'event'],
};

export const schema = iconSchema({ primary: '#000000', accent: '#2EF2C4', surface: '#E6FFFA' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#06303F' },
  tile: { container: 'squircle', fill: 'solid', surface: '#021B26', primary: '#2EF2C4', scale: 0.56 },
  coral: { container: 'circle', fill: 'solid', surface: '#FF7A59', primary: '#021B26', accent: '#E6FFFA', weight: 'bold', scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CalendarHeartIcon} badgeGlyph={PlusIcon} p={p} id="save-the-date" />;
}
