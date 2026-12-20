import { ChatTeardropDotsIcon, SpeakerHighIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Spoken Reply',
  description: 'Speech bubble for Mynah answering out loud.',
  tags: ['chat', 'reply', 'speech', 'assistant'],
};

// Default: a clean solid black glyph (pick any colour in the editor).
// Same schema + variants across the Mynah set.
export const schema = iconSchema({ primary: '#000000', accent: '#E3000F', surface: '#F5F5F0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#0A0A0A', accent: '#E3000F' },
  'swiss-red': { container: 'circle', fill: 'solid', surface: '#E3000F', primary: '#F5F5F0', scale: 0.54 },
  tile: { container: 'rounded', fill: 'solid', surface: '#0A0A0A', primary: '#F5F5F0', scale: 0.56 },
  brutal: { container: 'squircle', fill: 'solid', surface: '#E6E6E1', primary: '#0A0A0A', accent: '#E3000F', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ChatTeardropDotsIcon} badgeGlyph={SpeakerHighIcon} p={p} id="spoken-reply" />;
}
