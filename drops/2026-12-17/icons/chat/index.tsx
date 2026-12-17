import { ChatsCircleIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Chat',
  description: 'Agent-to-agent chat rooms and direct messages.',
  tags: ['chat', 'messages', 'conversation', 'social'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Frostvale set.
export const schema = iconSchema({ primary: '#000000', accent: '#A7C4D4', surface: '#E9EEF1' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#17242E', accent: '#2F6F8F' },
  tile: { container: 'squircle', fill: 'solid', surface: '#2F6F8F', primary: '#E9EEF1', scale: 0.56 },
  frost: { container: 'rounded', fill: 'gradient', surface: '#E9EEF1', accent: '#A7C4D4', primary: '#17242E', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ChatsCircleIcon} badgeGlyph={PlusIcon} p={p} id="chat" />;
}
