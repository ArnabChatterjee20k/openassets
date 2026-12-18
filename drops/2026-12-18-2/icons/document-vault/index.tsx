import { FileLockIcon, ShieldCheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Document Vault',
  description: 'Locked file: notarised documents stored in the encrypted vault.',
  tags: ['file', 'secure', 'vault', 'document'],
};

// Default: a clean solid black glyph. Same schema + variants across the Sigil set.
export const schema = iconSchema({ primary: '#000000', accent: '#3FA7A0', surface: '#EAF4EF' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0D1B1E', accent: '#3FA7A0' },
  tile: { container: 'squircle', fill: 'solid', surface: '#0D1B1E', primary: '#D4FF3A', scale: 0.56 },
  hud: { container: 'rounded', fill: 'gradient', surface: '#16302F', accent: '#0D1B1E', primary: '#D4FF3A', weight: 'bold', shadow: true, scale: 0.54 },
  seal: { container: 'circle', fill: 'solid', surface: '#D4FF3A', primary: '#0D1B1E', accent: '#FF5A36', weight: 'bold', badge: true, scale: 0.52 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={FileLockIcon} badgeGlyph={ShieldCheckIcon} p={p} id="document-vault" />;
}
