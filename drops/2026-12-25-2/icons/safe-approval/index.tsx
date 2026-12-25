import { CheckFatIcon, ShieldCheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Safe Approval',
  description: 'Shield with a tick, shown when a transaction passed the signing check.',
  tags: ['shield', 'security', 'approval', 'signing', 'web3'],
};

export const schema = iconSchema({ primary: '#000000', accent: '#D9381E', surface: '#F2EBDD' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#111111', accent: '#D9381E' },
  tile: { container: 'circle', fill: 'solid', surface: '#D9381E', primary: '#F2EBDD', scale: 0.64 },
  blueprint: { container: 'rounded', fill: 'solid', surface: '#1D4E9E', primary: '#F2EBDD', weight: 'bold', scale: 0.66 },
  poster: { container: 'circle', fill: 'solid', surface: '#F2B90F', primary: '#111111', accent: '#F2EBDD', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ShieldCheckIcon} badgeGlyph={CheckFatIcon} p={p} id="safe-approval" />;
}
