import { StarIcon, VoicemailIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Listener Voicemail',
  description: 'Voicemail reels for the call-in line, listener stories and voice replies.',
  tags: ['podcast', 'voicemail', 'call-in', 'listener', 'message'],
};

// Default: a clean solid black glyph. Same schema + variants across the Coat Check set.
export const schema = iconSchema({ primary: '#000000', accent: '#B026FF', surface: '#FBEFFF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#24003D', accent: '#B026FF' },
  tile: { container: 'squircle', fill: 'solid', surface: '#24003D', primary: '#FBEFFF', scale: 0.56 },
  uv: { container: 'circle', fill: 'gradient', surface: '#B026FF', accent: '#FF2E88', primary: '#12001F', scale: 0.54 },
  stub: { container: 'rounded', fill: 'solid', surface: '#FFD600', primary: '#12001F', accent: '#FF2E88', weight: 'bold', shadow: true, badge: true, scale: 0.5 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={VoicemailIcon} badgeGlyph={StarIcon} p={p} id="night-line" />;
}
