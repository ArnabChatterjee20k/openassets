import { DownloadSimpleIcon, CheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Download Weights',
  description: 'Download weights: grab the open Apache-2.0 checkpoint.',
  tags: ['download', 'open weights', 'model', 'release'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Magpie set.
export const schema = iconSchema({ primary: '#000000', accent: '#D9381E', surface: '#F2EBDD' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#111111', accent: '#1D4E9E' },
  bauhaus: { container: 'circle', fill: 'solid', surface: '#D9381E', primary: '#F2EBDD', weight: 'bold', scale: 0.58 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#F2B90F', primary: '#111111', accent: '#F2EBDD', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={DownloadSimpleIcon} badgeGlyph={CheckIcon} p={p} id="download-weights" />;
}
