import { PlusIcon, TrophyIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Achievements',
  description: 'A trophy, for the achievements screen, unlock toasts and the end-of-run summary.',
  tags: ['game', 'trophy', 'achievement', 'award', 'win'],
};

// Same schema and variants across the set.
export const schema = iconSchema({ primary: '#000000', accent: '#C9A45C', surface: '#F3EDE2' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  regular: { weight: 'regular' },
  bold: { weight: 'bold' },
  thin: { weight: 'thin' },
  duotone: { weight: 'duotone', primary: '#1C1C20', accent: '#C9A45C' },
  tile: { container: 'squircle', fill: 'solid', surface: '#0D0D0F', primary: '#C9A45C', scale: 0.65 },
  coin: { container: 'circle', fill: 'solid', surface: '#C9A45C', primary: '#0D0D0F', accent: '#F3EDE2', scale: 0.65 },
};

export default function Icon(p: z.infer<typeof schema>) {
  return <IconArt glyph={TrophyIcon} badgeGlyph={PlusIcon} p={p} id="achievements" />;
}
