import { IdentificationBadgeIcon, SealCheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Team Badge',
  description: 'Identification badge for the team page, employee profiles and "meet the team".',
  tags: ['team', 'employee', 'profile', 'hiring'],
};

// Default: a clean solid black glyph. Same schema + variants across the Pomelo set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF7A00', surface: '#FFE9A8' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1C2B1A', accent: '#FF7A00' },
  citrus: { container: 'circle', fill: 'solid', surface: '#FF7A00', primary: '#FFF8E1', scale: 0.6 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFE9A8', primary: '#1C2B1A', accent: '#2BB24C', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={IdentificationBadgeIcon} badgeGlyph={SealCheckIcon} p={p} id="team-badge" />;
}
