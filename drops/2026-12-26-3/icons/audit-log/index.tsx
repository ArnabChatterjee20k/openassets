import { CheckIcon, ClipboardTextIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Audit Log',
  description: 'Clipboard with entries for audit trails and compliance evidence.',
  tags: ['audit', 'log', 'compliance', 'report'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#F5C6AA', surface: '#FFE8E0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold', primary: '#3F1019' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#2A0A10', accent: '#E3173E' },
  tile: { container: 'squircle', fill: 'solid', surface: '#E3173E', primary: '#FFE8E0', scale: 0.6 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#F5C6AA', primary: '#2A0A10', accent: '#F7B32B', weight: 'bold', shadow: true, badge: true, scale: 0.55 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={ClipboardTextIcon} badgeGlyph={CheckIcon} p={p} id="audit-log" />;
}
