import { CheckFatIcon, HandshakeIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Offer Accepted',
  description: 'Handshake icon for accepted offers, closing steps and agent contact.',
  tags: ['real estate', 'offer', 'deal', 'closing', 'agent'],
};

// Same schema and variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF8E5E', surface: '#FFE9D6' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#2B1B2E', accent: '#E5487A' },
  tile: { container: 'squircle', fill: 'solid', surface: '#2B1B2E', primary: '#FFD27F', scale: 0.56 },
  sunset: { container: 'circle', fill: 'gradient', surface: '#FF8E5E', accent: '#E5487A', primary: '#FFF3E8', scale: 0.55 },
  alert: { container: 'rounded', fill: 'solid', surface: '#FFE9D6', primary: '#2B1B2E', accent: '#FF8E5E', shadow: true, badge: true, scale: 0.52 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={HandshakeIcon} badgeGlyph={CheckFatIcon} p={p} id="offer-accepted" />;
}
