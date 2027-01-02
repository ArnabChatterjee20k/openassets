import { ChatTeardropTextIcon, SparkleIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Describe App',
  description: 'Say what the app should do, in a sentence or two.',
  tags: ['small apps', 'prompt', 'chat'],
};

// Default: a clean solid black glyph. Same schema and variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#F2A541', surface: '#F1E4D3' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#3B1F14', accent: '#C8553D' },
  clay: { container: 'squircle', fill: 'solid', surface: '#C8553D', primary: '#F1E4D3', scale: 0.55 },
  glaze: { container: 'circle', fill: 'solid', surface: '#4F6D58', primary: '#F1E4D3', weight: 'bold', scale: 0.55 },
  stamped: { container: 'rounded', fill: 'solid', surface: '#F2A541', primary: '#3B1F14', weight: 'bold', shadow: true, scale: 0.6 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ChatTeardropTextIcon} badgeGlyph={SparkleIcon} p={p} id="describe-app" />;
}
