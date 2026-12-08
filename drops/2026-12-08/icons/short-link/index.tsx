import { forwardRef, type ComponentProps } from 'react';
import { CheckFatIcon, LinkIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema, type Glyph } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Short Link',
  description: 'A chain link: the core object of every Kerf link row.',
  tags: ['link', 'url', 'shortener', 'share'],
};

// Default: a clean solid black glyph. Same schema + variants across the Kerf set.
export const schema = iconSchema({ primary: '#000000', accent: '#7FB2FF', surface: '#EAF2FF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0F3B8C', accent: '#7FB2FF' },
  blueprint: { container: 'rounded', fill: 'solid', surface: '#0F3B8C', primary: '#EAF2FF', weight: 'bold', scale: 0.56 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFDD00', primary: '#0B1F4A', accent: '#7FB2FF', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

// Phosphor's filled link sits inside a square tile; draw the solid weight as the
// bold chain instead so it matches the set's silhouettes.
const SolidLink = forwardRef<SVGSVGElement, ComponentProps<typeof LinkIcon>>((props, ref) => (
  <LinkIcon ref={ref} {...props} weight={props.weight === 'fill' ? 'bold' : props.weight} />
)) as unknown as Glyph;

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={SolidLink} badgeGlyph={CheckFatIcon} p={p} id="short-link" />;
}
