import { ShieldCheckIcon, VaultIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Vault',
  description: 'Your vault: the one encrypted vault.bolt file that holds everything. For the vault list, sync status and lock screen.',
  tags: ['vault', 'file', 'encrypted', 'security'],
};

// Default: a clean solid black glyph. Same schema + variants across the Deadbolt set.
export const schema = iconSchema({ primary: '#000000', accent: '#FF00E5', surface: '#F0FFE0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#0B0B0B', accent: '#FF00E5' },
  tile: { container: 'squircle', fill: 'solid', surface: '#0B0B0B', primary: '#C6FF00', scale: 0.56 },
  acid: { container: 'circle', fill: 'solid', surface: '#C6FF00', primary: '#0B0B0B', weight: 'bold', scale: 0.54 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FF00E5', primary: '#0B0B0B', accent: '#00F0FF', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={VaultIcon} badgeGlyph={ShieldCheckIcon} p={p} id="vault-file" />;
}
