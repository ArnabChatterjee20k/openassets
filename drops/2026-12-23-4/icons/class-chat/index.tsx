import { ChatsCircleIcon, HeartIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Class Chat',
  description: 'Two speech bubbles for the student community, questions and critique threads.',
  tags: ['course', 'community', 'chat', 'critique', 'education'],
};

// Default: a clean solid black glyph. Same schema + variants across the Softbody set.
export const schema = iconSchema({ primary: '#000000', accent: '#3D5AFE', surface: '#DADDE3' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#101219', accent: '#3D5AFE' },
  tile: { container: 'squircle', fill: 'solid', surface: '#3D5AFE', primary: '#F4F6FB', scale: 0.56 },
  chrome: { container: 'circle', fill: 'gradient', surface: '#F4F6FB', accent: '#A3ACBC', primary: '#101219', scale: 0.54 },
  jelly: { container: 'rounded', fill: 'solid', surface: '#F4F6FB', primary: '#101219', accent: '#FF3DB4', weight: 'bold', shadow: true, badge: true, scale: 0.5 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ChatsCircleIcon} badgeGlyph={HeartIcon} p={p} id="class-chat" />;
}
