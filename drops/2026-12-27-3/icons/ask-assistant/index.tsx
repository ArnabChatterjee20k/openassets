import { ChatCircleDotsIcon, StarFourIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Ask Assistant',
  description: 'Chat bubble with typing dots for the button that opens a conversation with the assistant.',
  tags: ['ai assistant', 'chat', 'ask', 'conversation'],
};

export const schema = iconSchema({ primary: '#000000', accent: '#FF4F6D', surface: '#FFD3C2' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#3D0E2A', accent: '#FF4F6D' },
  tile: { container: 'squircle', fill: 'solid', surface: '#FF4F6D', primary: '#FFEDE1', scale: 0.7 },
  slab: { container: 'circle', fill: 'solid', surface: '#FFB627', primary: '#3D0E2A', accent: '#FF8FA0', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ChatCircleDotsIcon} badgeGlyph={StarFourIcon} p={p} id="gloam-ask-assistant" />;
}
