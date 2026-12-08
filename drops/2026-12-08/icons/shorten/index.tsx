import { LinkSimpleIcon, ScissorsIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Shorten',
  description: 'Scissors for the Shorten action that cuts a long URL down to a short slug.',
  tags: ['shorten', 'cut', 'url', 'action'],
};

// Default: a clean solid black glyph. Same schema + variants across the Kerf set.
export const schema = iconSchema({ primary: '#000000', accent: '#7FB2FF', surface: '#EAF2FF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0F3B8C', accent: '#7FB2FF' },
  blueprint: { container: 'rounded', fill: 'solid', surface: '#0F3B8C', primary: '#EAF2FF', weight: 'bold', scale: 0.56 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFDD00', primary: '#0B1F4A', accent: '#7FB2FF', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ScissorsIcon} badgeGlyph={LinkSimpleIcon} p={p} id="shorten" />;
}
