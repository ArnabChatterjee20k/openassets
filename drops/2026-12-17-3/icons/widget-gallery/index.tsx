import { SquaresFourIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Widget Gallery',
  description: 'Lapel tab icon for browsing and managing every widget you have made.',
  tags: ['widgets', 'gallery', 'home screen', 'grid'],
};

// Default: a clean solid black glyph. Same schema + variants across the Lapel set.
export const schema = iconSchema({ primary: '#000000', accent: '#C9A45C', surface: '#F3EDE2' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#1C1C20', accent: '#C9A45C' },
  gilded: { container: 'squircle', fill: 'solid', surface: '#1C1C20', primary: '#C9A45C', scale: 0.56 },
  plate: { container: 'rounded', fill: 'gradient', surface: '#E8D9B5', accent: '#C9A45C', primary: '#0D0D0F', weight: 'bold', scale: 0.56 },
  enamel: { container: 'rounded', fill: 'solid', surface: '#C9A45C', primary: '#0D0D0F', weight: 'bold', shadow: true, scale: 0.54 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={SquaresFourIcon} badgeGlyph={PlusIcon} p={p} id="widget-gallery" />;
}
