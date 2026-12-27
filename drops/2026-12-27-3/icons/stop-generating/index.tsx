import { StarFourIcon, StopCircleIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Stop Generating',
  description: 'Stop button shown while the assistant is writing a reply.',
  tags: ['ai assistant', 'stop', 'cancel', 'control'],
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
  return <IconArt glyph={StopCircleIcon} badgeGlyph={StarFourIcon} p={p} id="gloam-stop-generating" />;
}
