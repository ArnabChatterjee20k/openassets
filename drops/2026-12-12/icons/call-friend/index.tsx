import { PhoneCallIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Call a Friend',
  description: 'Start a Housecall: ring a friend into your cleaning room.',
  tags: ['call', 'phone', 'ring', 'voice'],
};

// Default: a clean solid black glyph (pick any colour in the editor).
// Same schema + variants across the Housecall set.
export const schema = iconSchema({ primary: '#000000', accent: '#E9B44C', surface: '#F4E9D8' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#2E2A24', accent: '#D96C3D' },
  tile: { container: 'squircle', fill: 'solid', surface: '#D96C3D', primary: '#F4E9D8', scale: 0.56 },
  girard: { container: 'circle', fill: 'solid', surface: '#E9B44C', primary: '#2E2A24', accent: '#D96C3D', weight: 'bold', shadow: true, badge: true, scale: 0.54 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={PhoneCallIcon} badgeGlyph={PlusIcon} p={p} id="call-friend" />;
}
