import { MicrophoneStageIcon, SparkleIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Says Their Name',
  description: "Says their name: Santa speaks the child's name in the video (name & pronunciation step).",
  tags: ['voice', 'name', 'microphone', 'personalised'],
};

// Default: a clean solid black glyph. Same schema + variants across the Sleighmail set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF4F6D', surface: '#FFEDE1' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#3D0E2A', accent: '#FF4F6D' },
  marquee: { container: 'squircle', fill: 'solid', surface: '#7B2CBF', primary: '#FFB627', scale: 0.56 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FF4F6D', primary: '#3D0E2A', accent: '#FFB627', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={MicrophoneStageIcon} badgeGlyph={SparkleIcon} p={p} id="says-their-name" />;
}
