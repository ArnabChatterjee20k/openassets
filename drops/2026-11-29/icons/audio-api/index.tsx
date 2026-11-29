import { BracketsCurlyIcon, LightningIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Audio API',
  description: 'The Fathom text-to-speech API endpoint for developers.',
  tags: ['fathom', 'api', 'developer', 'code', 'endpoint'],
};

// Default: a clean solid black glyph. Same schema + variants across the Fathom set.
export const schema = iconSchema({ primary: '#000000', accent: '#2EF2C4', surface: '#06303F' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#021B26', accent: '#2EF2C4' },
  abyss: { container: 'squircle', fill: 'gradient', surface: '#06303F', accent: '#1B7FA6', primary: '#2EF2C4', scale: 0.56 },
  coral: { container: 'circle', fill: 'solid', surface: '#FF7A59', primary: '#021B26', scale: 0.54 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#2EF2C4', primary: '#021B26', accent: '#FF7A59', weight: 'bold', shadow: true, badge: true, scale: 0.5 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={BracketsCurlyIcon} badgeGlyph={LightningIcon} p={p} id="audio-api" />;
}
