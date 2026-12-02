import { IdentificationBadgeIcon, CheckFatIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Agent Identity',
  description: 'An ID badge, for the identity screen where each AI agent gets a signed pass.',
  tags: ['identity', 'agent', 'badge', 'id'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Doorlist set.
export const schema = iconSchema({ primary: '#000000', accent: '#B026FF', surface: '#FBEFFF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#12001F', accent: '#B026FF' },
  'uv-tile': { container: 'squircle', fill: 'gradient', surface: '#B026FF', accent: '#FF2E88', primary: '#FBEFFF', scale: 0.56 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFD600', primary: '#12001F', accent: '#FF2E88', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={IdentificationBadgeIcon} badgeGlyph={CheckFatIcon} p={p} id="agent-identity" />;
}
