import { StarIcon, StorefrontIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Storefront',
  description: 'Shopfront with an awning for the address, directions and "find us" links.',
  tags: ['restaurant', 'storefront', 'location', 'address', 'shop'],
};

export const schema = iconSchema({ primary: '#000000', accent: '#FF6BAE', surface: '#F7DDEB' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#3A1F4A' },
  tile: { container: 'squircle', fill: 'gradient', surface: '#FF8FC3', accent: '#A99DFF', primary: '#3A1F4A', scale: 0.65 },
  bill: { container: 'rounded', fill: 'solid', surface: '#4FD1C5', primary: '#3A1F4A', accent: '#FF6BAE', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={StorefrontIcon} badgeGlyph={StarIcon} p={p} id="storefront" />;
}
