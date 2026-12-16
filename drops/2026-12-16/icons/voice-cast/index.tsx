import { MicrophoneStageIcon, SparkleIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Voice Cast',
  description: 'The Voice Cast department: AI voices for every character, in 40 languages.',
  tags: ['voice', 'voiceover', 'cast', 'animation studio'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Inkfish department set.
export const schema = iconSchema({ primary: '#000000', accent: '#2EF2C4', surface: '#E6FFFA' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#021B26', accent: '#2EF2C4' },
  photophore: { container: 'squircle', fill: 'solid', surface: '#06303F', primary: '#2EF2C4', scale: 0.56 },
  coral: { container: 'circle', fill: 'gradient', surface: '#FFD9CC', accent: '#FF7A59', primary: '#021B26', weight: 'bold', scale: 0.54 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#2EF2C4', primary: '#021B26', accent: '#FF7A59', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={MicrophoneStageIcon} badgeGlyph={SparkleIcon} p={p} id="voice-cast" />;
}
