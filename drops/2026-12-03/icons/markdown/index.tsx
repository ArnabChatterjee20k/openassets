import { MarkdownLogoIcon, LightningIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Markdown',
  description: 'The markdown mark, for "served as markdown" states and settings.',
  tags: ['markdown', 'format', 'content', 'agents'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Hashmark set.
export const schema = iconSchema({ primary: '#000000', accent: '#C9A45C', surface: '#F3EDE2' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0D0D0F', accent: '#C9A45C' },
  'gold tile': { container: 'squircle', fill: 'solid', surface: '#0D0D0F', primary: '#C9A45C', scale: 0.56 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#C9A45C', primary: '#0D0D0F', accent: '#F3EDE2', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={MarkdownLogoIcon} badgeGlyph={LightningIcon} p={p} id="markdown" />;
}
