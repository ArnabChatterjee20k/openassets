import { CertificateIcon, CheckIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Articles of Incorporation',
  description: 'Certificate of incorporation or articles of organization, ready to download.',
  tags: ['certificate', 'articles', 'document', 'legal'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Stampwell set.
export const schema = iconSchema({ primary: '#000000', accent: '#C6FF00', surface: '#F0FFE0' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#0B0B0B', accent: '#FF00E5' },
  acid: { container: 'squircle', fill: 'solid', surface: '#0B0B0B', primary: '#C6FF00', accent: '#FF00E5', scale: 0.56 },
  riso: { container: 'rounded', fill: 'solid', surface: '#FF48B0', primary: '#1F2A6B', accent: '#FFE800', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={CertificateIcon} badgeGlyph={CheckIcon} p={p} id="certificate" />;
}
