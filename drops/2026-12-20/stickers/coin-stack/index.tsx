import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Coin Stack',
  description: 'A wobbly stack of four coins with one standing coin marked ₦, for balances, payouts and "money in" moments.',
  tags: ['coins', 'money', 'balance', 'naira', 'doodle'],
};

export const schema = stickerSchema({ fill: '#C9C1FF', accent: '#FF9CC8', ink: '#3E2F9A' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#8A7BFF', ink: '#2A1F5E' },
  'die-cut': { border: true },
  gold: { fill: '#FFD27A', accent: '#FF7EB6', ink: '#7A4A00' },
  mint: { fill: '#A6EDE6', accent: '#FF7EB6', ink: '#1C5F59' },
};

export default function CoinStack(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const cx = 104;
  const coin = (y: number, dx: number) => (
    <>
      <Doodle shape={sk.rect(cx + dx - 62, y, 124, 26, 13)} fill={tint(p.fill, -0.12)} hatch={false} />
      <Doodle shape={sk.ellipse(cx + dx, y + 2, 62, 17)} />
    </>
  );
  return (
    <Sticker p={p} label="Coin stack">
      {coin(196, 4)}
      {coin(168, -4)}
      {coin(140, 6)}
      {coin(112, 0)}
      {/* the standing coin with a naira mark */}
      <Doodle shape={sk.circle(182, 150, 52)} fill={p.accent} />
      <Doodle shape={sk.circle(182, 150, 36)} fill={tint(p.accent, 0.35)} hatch={false} />
      <Line
        shape={[
          sk.poly([[170, 172], [170, 128], [194, 172], [194, 128]], { closed: false }),
          sk.poly([[162, 146], [202, 146]], { closed: false }),
        ]}
        weight={p.weight * 0.9}
      />
      <Doodle shape={sk.sparkle(60, 64, 15)} fill={p.accent} hatch={false} weight={p.weight * 0.6} />
    </Sticker>
  );
}
