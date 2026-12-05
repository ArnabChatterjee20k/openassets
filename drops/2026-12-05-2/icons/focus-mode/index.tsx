import { CornersInIcon, SparkleIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Focus Mode',
  description: 'Hide the chrome and keep only the page.',
  tags: ['notes', 'focus', 'distraction-free', 'fullscreen'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Recto toolbar set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF48B0', surface: '#F4EFE6' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1F2A6B', accent: '#FF48B0' },
  'riso tile': { container: 'squircle', fill: 'solid', surface: '#FF48B0', primary: '#F4EFE6', scale: 0.56 },
  misprint: { container: 'rounded', fill: 'solid', surface: '#FFE800', primary: '#1F2A6B', accent: '#FF48B0', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CornersInIcon} badgeGlyph={SparkleIcon} p={p} id="focus-mode" />;
}
