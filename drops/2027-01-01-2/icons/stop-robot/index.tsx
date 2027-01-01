import { HandPalmIcon, PauseIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Stop Robot',
  description: 'A raised palm: pause the arm at once, or show that a robot is holding still.',
  tags: ['stop', 'pause', 'safety', 'robot'],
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
  return <IconArt glyph={HandPalmIcon} badgeGlyph={PauseIcon} p={p} id="stop-robot" />;
}
