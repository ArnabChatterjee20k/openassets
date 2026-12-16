import { IdentificationBadgeIcon, CheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Staff Badge',
  description: 'A teammate profile and permissions badge, for hiring and roles.',
  tags: ['hire', 'profile', 'badge', 'permissions'],
};

// Default: a clean solid black glyph. Same schema + variants across the Ensemble set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF5C8A', surface: '#FFE45C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', accent: '#FF5C8A' },
  tile: { container: 'rounded', fill: 'solid', surface: '#000000', primary: '#FFE45C', scale: 0.56 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFE45C', primary: '#000000', accent: '#00D1A0', weight: 'bold', shadow: true, badge: true, scale: 0.6 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={IdentificationBadgeIcon} badgeGlyph={CheckIcon} p={p} id="staff-badge" />;
}
