import { EyeSlashIcon, RecordIcon as BadgeIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Hidden on Share',
  description: 'The prompter is invisible to screen share and recordings.',
  tags: ['privacy', 'hidden', 'screen share', 'eyeline'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Eyeline set.
export const schema = iconSchema({ primary: '#000000', accent: '#E3000F', surface: '#F5F5F0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0A0A0A', accent: '#E3000F' },
  tally: { container: 'squircle', fill: 'solid', surface: '#0A0A0A', primary: '#F5F5F0', accent: '#E3000F', scale: 0.6, badge: true },
  brutal: { container: 'rounded', fill: 'solid', surface: '#E3000F', primary: '#0A0A0A', accent: '#F5F5F0', weight: 'bold', shadow: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={EyeSlashIcon} badgeGlyph={BadgeIcon} p={p} id="hidden-on-share" />;
}
