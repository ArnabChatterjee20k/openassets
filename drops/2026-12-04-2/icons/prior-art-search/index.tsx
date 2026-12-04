import { MagnifyingGlassIcon, CheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Prior-Art Search',
  description: 'Search existing patents for prior art before filing.',
  tags: ['search', 'prior art', 'patent', 'research'],
};

// Default: a clean solid black glyph. Same schema + variants across the Napkin set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF7EB6', surface: '#F7DDEB' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#3A1F4A', accent: '#8A7BFF' },
  candy: { container: 'squircle', fill: 'solid', surface: '#FF7EB6', primary: '#3A1F4A', scale: 0.56 },
  blueprint: { container: 'circle', fill: 'gradient', surface: '#F7DDEB', accent: '#8A7BFF', primary: '#3A1F4A', weight: 'fill', scale: 0.54 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FDF3F8', primary: '#3A1F4A', accent: '#4FD1C5', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={MagnifyingGlassIcon} badgeGlyph={CheckIcon} p={p} id="prior-art-search" />;
}
