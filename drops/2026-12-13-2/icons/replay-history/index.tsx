import { ClockCounterClockwiseIcon, PlayIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Replay History',
  description: 'Counter-clockwise clock, for browsing every year of listening before this one.',
  tags: ['history', 'replay', 'rewind', 'past years'],
};

// Default: a clean solid black glyph. Same schema + variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#C8553D', surface: '#F1E4D3' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#3B1F14', accent: '#F2A541' },
  tile: { container: 'squircle', fill: 'solid', surface: '#C8553D', primary: '#F1E4D3', scale: 0.56 },
  sleeve: { container: 'rounded', fill: 'solid', surface: '#E5CDB2', primary: '#3B1F14', accent: '#F2A541', weight: 'fill', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ClockCounterClockwiseIcon} badgeGlyph={PlayIcon} p={p} id="replay-history" />;
}
