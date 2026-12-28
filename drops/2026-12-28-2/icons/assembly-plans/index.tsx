import { CompassToolIcon, StarIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Assembly Plans',
  description: 'Drafting compass, for build instructions and downloadable plans on a product page.',
  tags: ['compass', 'plans', 'instructions', 'assembly', 'diy'],
};

// Default: a solid black glyph. Every icon in the set shares this schema and these variants.
export const schema = iconSchema({ primary: '#000000', accent: '#8FC1F5', surface: '#EAF2FF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0F4491', accent: '#8FC1F5' },
  blueprint: { container: 'rounded', fill: 'solid', surface: '#0F4491', primary: '#F7FAFF', weight: 'regular', scale: 0.7 },
  lamp: { container: 'circle', fill: 'solid', surface: '#FFD91A', primary: '#0F4491', accent: '#F7FAFF', weight: 'fill', shadow: true, scale: 0.65 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CompassToolIcon} badgeGlyph={StarIcon} p={p} id="assembly-plans" />;
}
