import { BoundingBoxIcon, SparkleIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Object Detector',
  description: 'Model type: find and box objects in a photo.',
  tags: ['ml', 'object detection', 'bounding box', 'vision', 'model type'],
};

// Default: a clean solid black glyph. Same schema + variants across the Tessel set.
export const schema = iconSchema({ primary: '#000000', accent: '#D9381E', surface: '#F2EBDD' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#111111', accent: '#D9381E' },
  bauhaus: { container: 'circle', fill: 'solid', surface: '#D9381E', primary: '#F2EBDD', scale: 0.54 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#F2B90F', primary: '#111111', accent: '#D9381E', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={BoundingBoxIcon} badgeGlyph={SparkleIcon} p={p} id="object-detector" />;
}
