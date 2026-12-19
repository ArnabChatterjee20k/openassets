import { MagicWandIcon, SparkleIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Generate Ad',
  description: 'Magic wand for AI-drafted ad creatives.',
  tags: ['ai', 'generate', 'create', 'magic'],
};

// Default: a clean solid black glyph. Same schema + variants across the Hunch set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF4F6D', surface: '#FFD3C2' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#3D0E2A', accent: '#FF4F6D' },
  sorbet: { container: 'squircle', fill: 'gradient', surface: '#FFB627', accent: '#FF4F6D', primary: '#3D0E2A', scale: 0.6 },
  sticker: { container: 'circle', fill: 'solid', surface: '#FFD3C2', primary: '#3D0E2A', accent: '#FFB627', weight: 'bold', shadow: true, badge: true, scale: 0.54 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={MagicWandIcon} badgeGlyph={SparkleIcon} p={p} id="generate-ad" />;
}
