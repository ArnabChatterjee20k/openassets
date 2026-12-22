import { PresentationChartIcon, ArrowRightIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Slides',
  description: 'Share slides, presentation mode and deck uploads.',
  tags: ['slides', 'presentation', 'deck', 'screen share', 'webinar'],
};

// Default: a clean solid black glyph. Same schema + variants across the Sala set.
export const schema = iconSchema({ primary: '#000000', accent: '#F49CBB', surface: '#E9E3F5' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#231942', accent: '#5E4AE3' },
  tile: { container: 'squircle', fill: 'solid', surface: '#5E4AE3', primary: '#E9E3F5', scale: 0.56 },
  gala: { container: 'circle', fill: 'gradient', surface: '#E9E3F5', accent: '#F49CBB', primary: '#231942', weight: 'bold', badge: true, scale: 0.54 },
  spotlight: { container: 'rounded', fill: 'solid', surface: '#F49CBB', primary: '#231942', accent: '#231942', weight: 'bold', shadow: true, scale: 0.54 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={PresentationChartIcon} badgeGlyph={ArrowRightIcon} p={p} id="slides" />;
}
