import { HandArrowUpIcon, PlayIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Pick Up',
  description: 'An open hand under a rising arrow: start a pick, lift an object or open the gripper controls.',
  tags: ['grip', 'hand', 'pick', 'robot'],
};

// Default: a solid black glyph. Same schema and variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#3FA7A0', surface: '#F1F3E4' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#16302F', accent: '#3FA7A0' },
  tile: { container: 'circle', fill: 'solid', surface: '#0D1B1E', primary: '#D4FF3A', accent: '#FF5A36', scale: 0.56 },
  plinth: { container: 'rounded', fill: 'solid', surface: '#D4FF3A', primary: '#0D1B1E', accent: '#FF5A36', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={HandArrowUpIcon} badgeGlyph={PlayIcon} p={p} id="pick-up" />;
}
