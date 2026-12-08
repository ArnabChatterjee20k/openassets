import { forwardRef, type ComponentProps } from 'react';
import { LinkBreakIcon, ProhibitIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema, type Glyph } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Blocked Link',
  description: 'A broken chain link for destinations the safety scan has blocked.',
  tags: ['blocked', 'phishing', 'broken', 'warning'],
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

// Phosphor's filled link-break sits inside a square tile; draw the solid weight
// as the bold broken chain so it matches the set's silhouettes.
const SolidLinkBreak = forwardRef<SVGSVGElement, ComponentProps<typeof LinkBreakIcon>>((props, ref) => (
  <LinkBreakIcon ref={ref} {...props} weight={props.weight === 'fill' ? 'bold' : props.weight} />
)) as unknown as Glyph;

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={SolidLinkBreak} badgeGlyph={ProhibitIcon} p={p} id="blocked-link" />;
}
