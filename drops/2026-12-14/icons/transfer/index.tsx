import { ArrowsLeftRightIcon, LightningIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Transfer',
  description: 'Move money between accounts or friends.',
  tags: ['transfer', 'send', 'payments', 'fintech'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Pinch set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF6F91', surface: '#FFE3D3' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#1A1A2E', accent: '#00B3A4' },
  tile: { container: 'squircle', fill: 'solid', surface: '#FF6F91', primary: '#1A1A2E', scale: 0.6 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFC93C', primary: '#1A1A2E', accent: '#00B3A4', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
  mint: { container: 'circle', fill: 'solid', surface: '#00B3A4', primary: '#FFF6E9', weight: 'bold', scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ArrowsLeftRightIcon} badgeGlyph={LightningIcon} p={p} id="transfer" />;
}
