import { PuzzlePieceIcon, CheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Extensions',
  description: 'Install and manage extensions.',
  tags: ['extensions', 'plugins', 'marketplace'],
};

// Default: a clean solid black glyph. Same schema + variants across the Torque set.
export const schema = iconSchema({ primary: '#000000', accent: '#C6FF00', surface: '#0B0B0B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#0B0B0B', accent: '#FF00E5' },
  overprint: { primary: '#0B0B0B', accent: '#FF00E5', shadow: true },
  tile: { container: 'squircle', fill: 'solid', surface: '#0B0B0B', primary: '#C6FF00', scale: 0.56 },
  acid: { container: 'rounded', fill: 'solid', surface: '#C6FF00', primary: '#0B0B0B', scale: 0.58 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#F0FFE0', primary: '#0B0B0B', accent: '#FF00E5', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={PuzzlePieceIcon} badgeGlyph={CheckIcon} p={p} id="extensions" />;
}
