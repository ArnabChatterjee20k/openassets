import { ChatTeardropTextIcon, PlayIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Prompt',
  description: 'Chat bubble with text: the message box where you describe the video you want.',
  tags: ['chat', 'prompt', 'message', 'input'],
};

// Default: a clean solid black glyph (pick any colour in the editor).
// Same schema + variants across the Reelway set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF7A00', surface: '#FFE9A8' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1C2B1A', accent: '#FF7A00' },
  'route-bullet': { container: 'circle', fill: 'solid', surface: '#FF7A00', primary: '#FFF8E1', scale: 0.54 },
  'sign-band': { container: 'rounded', fill: 'solid', surface: '#1C2B1A', primary: '#FFF8E1', weight: 'bold', scale: 0.56 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFE9A8', primary: '#1C2B1A', accent: '#FF3D7F', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ChatTeardropTextIcon} badgeGlyph={PlayIcon} p={p} id="prompt" />;
}
