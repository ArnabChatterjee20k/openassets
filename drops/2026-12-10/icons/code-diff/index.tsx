import { CodeBlockIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Code Diff',
  description: 'A code block, for the proposed-change view where the drafted fix is reviewed.',
  tags: ['diff', 'code', 'changes', 'git'],
};

// Default: a clean solid black glyph. Same schema + variants across the Chasen set.
export const schema = iconSchema({ primary: '#000000', accent: '#6A8D3A', surface: '#EEF1E6' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  duotone: { weight: 'duotone', primary: '#1E2A1A', accent: '#6A8D3A' },
  matcha: { container: 'squircle', fill: 'solid', surface: '#6A8D3A', primary: '#EEF1E6', scale: 0.6 },
  'hang-tag': { container: 'rounded', fill: 'solid', surface: '#DCE3CC', primary: '#1E2A1A', accent: '#E85D3F', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CodeBlockIcon} badgeGlyph={PlusIcon} p={p} id="code-diff" />;
}
