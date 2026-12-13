import { CursorClickIcon, LightningIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Touch Cursor',
  description: 'Touch-to-cursor mode: tap and drag on the glass to move and click the desktop pointer.',
  tags: ['cursor', 'click', 'pointer', 'touch', 'trackpad'],
};

// Default: a clean solid black glyph. Same schema + variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#E3173E', surface: '#FFE8E0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#2A0A10', accent: '#E3173E' },
  tile: { container: 'squircle', fill: 'solid', surface: '#E3173E', primary: '#FFE8E0', scale: 0.56 },
  crt: { container: 'rounded', fill: 'solid', surface: '#2A0A10', primary: '#F7B32B', accent: '#E3173E', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CursorClickIcon} badgeGlyph={LightningIcon} p={p} id="touch-cursor" />;
}
