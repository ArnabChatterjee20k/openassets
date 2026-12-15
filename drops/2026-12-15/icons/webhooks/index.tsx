import { WebhooksLogoIcon, LightningIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Webhooks',
  description: 'Webhooks, for release events sent to Slack, CI and deploy hooks.',
  tags: ['webhooks', 'events', 'integrations', 'api'],
};

// Default: a clean solid black glyph (pick any color in the editor).
// Same schema + variants across the Burnish set.
export const schema = iconSchema({ primary: '#000000', accent: '#3D5AFE', surface: '#DADDE3' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#101219', accent: '#3D5AFE' },
  chrome: { container: 'squircle', fill: 'gradient', surface: '#F4F5F8', accent: '#9EA6B4', primary: '#101219', scale: 0.56 },
  console: { container: 'rounded', fill: 'solid', surface: '#101219', primary: '#5C78FF', accent: '#FF3DB4', scale: 0.58, weight: 'bold' },
  brutal: { container: 'rounded', fill: 'solid', surface: '#FFE45C', primary: '#000000', accent: '#FF5C8A', weight: 'bold', shadow: true, badge: true, scale: 0.58 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={WebhooksLogoIcon} badgeGlyph={LightningIcon} p={p} id="webhooks" />;
}
