import { PlusIcon, RankingIcon } from '@phosphor-icons/react/ssr';
import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { IconArt, iconSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'icon',
  name: 'Leaderboard',
  description: 'A three-step podium, for the Weekly Ladder tab, friend rankings and rank-up notices.',
  tags: ['game', 'leaderboard', 'ranking', 'podium', 'ladder'],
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
  return <IconArt glyph={RankingIcon} badgeGlyph={PlusIcon} p={p} id="leaderboard" />;
}
