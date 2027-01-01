import { ArrowCounterClockwiseIcon, SparkleIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Free Retake',
  description: 'A turn-back arrow, for redoing the shot where somebody blinked.',
  tags: ['retake', 'redo', 'undo', 'again'],
};

// Solid black by default; the whole set shares this schema and these variants.
export const schema = iconSchema({ primary: '#000000', accent: '#FF6FAE', surface: '#FDF3F8' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#3A1F4A', accent: '#FF6FAE' },
  tile: { container: 'squircle', fill: 'solid', surface: '#FF6FAE', primary: '#3A1F4A', scale: 0.58 },
  bubble: { container: 'circle', fill: 'gradient', surface: '#FFC4DE', accent: '#8A7BFF', primary: '#3A1F4A', scale: 0.56 },
  kiosk: { container: 'rounded', fill: 'solid', surface: '#F7DDEB', primary: '#3A1F4A', accent: '#4FD1C5', shadow: true, badge: true, scale: 0.54 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ArrowCounterClockwiseIcon} badgeGlyph={SparkleIcon} p={p} id="free-retake" />;
}
