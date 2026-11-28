import { PlugsIcon, LightningIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Network Partition',
  description: 'Injected fault: a network link is cut between services.',
  tags: ['network', 'fault', 'partition', 'chaos'],
};

// Default: a clean solid black glyph. Same schema + variants across the Coldrun set.
export const schema = iconSchema({ primary: '#000000', accent: '#A7C4D4', surface: '#E9EEF1' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#17242E', accent: '#2F6F8F' },
  frost: { container: 'squircle', fill: 'solid', surface: '#2F6F8F', primary: '#E9EEF1', scale: 0.58 },
  brutal: { container: 'rounded', fill: 'solid', surface: '#A7C4D4', primary: '#17242E', accent: '#E4572E', weight: 'bold', shadow: true, badge: true, scale: 0.56 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={PlugsIcon} badgeGlyph={LightningIcon} p={p} id="network-partition" />;
}
