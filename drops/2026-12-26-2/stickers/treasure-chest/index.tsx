import { z } from 'zod';
import { color } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Treasure Chest',
  description: 'An open chest heaped with coins, for the Daily Vault post, reward emails and patch notes.',
  tags: ['treasure', 'chest', 'loot', 'coins', 'game', 'doodle'],
};

export const schema = stickerSchema({ fill: '#A9713C', accent: '#F2BF55', ink: '#3E2410' }).extend({
  lining: color('Lining').default('#5A2F1C'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  ember: { fill: '#E0563A', accent: '#FFC94F', ink: '#5C1D10', lining: '#7E1F18' },
  'ghost-light': { fill: '#3FA596', accent: '#FFE39A', ink: '#0F4A48', lining: '#1C615D' },
};

export default function ChestSticker(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Treasure chest">
      {/* Lid thrown back: we look into its lining. */}
      <Doodle shape={sk.curve([[40, 128], [38, 96], [50, 68], [84, 54], [128, 50], [172, 54], [206, 68], [218, 96], [216, 128]], true)} />
      <Doodle shape={sk.curve([[56, 128], [55, 100], [66, 80], [94, 70], [128, 67], [162, 70], [190, 80], [201, 100], [200, 128]], true)} fill={p.lining} weight={p.weight * 0.7} />
      {/* Coins. */}
      <Doodle shape={sk.circle(80, 124, 22)} fill={tint(p.accent, -0.12)} />
      <Doodle shape={sk.circle(178, 124, 22)} fill={tint(p.accent, -0.12)} />
      <Doodle shape={sk.circle(128, 112, 27)} fill={p.accent} />
      <Doodle shape={sk.circle(103, 134, 20)} fill={tint(p.accent, 0.15)} />
      <Doodle shape={sk.circle(153, 134, 20)} fill={tint(p.accent, 0.15)} />
      <Line shape={sk.arc(128, 112, 15, 190, 280)} weight={p.weight * 0.6} />
      {/* Box, straps, lock. */}
      <Doodle shape={sk.rect(34, 136, 188, 78, 12)} />
      <Doodle shape={sk.rect(56, 136, 20, 78, 3)} fill={p.accent} weight={p.weight * 0.75} />
      <Doodle shape={sk.rect(180, 136, 20, 78, 3)} fill={p.accent} weight={p.weight * 0.75} />
      <Doodle shape={sk.rect(107, 144, 42, 44, 9)} fill={p.accent} />
      <Line shape={sk.circle(128, 161, 4)} weight={p.weight * 1.3} />
      <Line shape={sk.curve([[128, 162], [128, 176]])} />
    </Sticker>
  );
}
