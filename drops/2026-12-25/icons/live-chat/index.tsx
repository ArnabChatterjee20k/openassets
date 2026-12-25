import { ChatCircleDotsIcon, HeartIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Live Chat',
  description: 'Chat bubble with typing dots, for the live chat tab, widget launcher and "chat with us" buttons.',
  tags: ['support', 'chat', 'message', 'typing', 'help desk'],
};

// Default: a clean solid black glyph. Same schema + variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF6F91', surface: '#FFE3D3' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1A1A2E', accent: '#00B3A4' },
  tile: { container: 'squircle', fill: 'solid', surface: '#FF6F91', primary: '#1A1A2E', scale: 0.7 },
  laminate: { container: 'rounded', fill: 'solid', surface: '#FFC93C', primary: '#1A1A2E', accent: '#00B3A4', shadow: true, badge: true, scale: 0.62 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ChatCircleDotsIcon} badgeGlyph={HeartIcon} p={p} id="live-chat" />;
}
