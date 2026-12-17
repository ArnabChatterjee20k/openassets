import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Trade Coin',
  description: 'A chunky crayon coin with a snowflake stamp and two swap arrows circling it, for pricing, wallet and trading sections.',
  tags: ['coin', 'trade', 'swap', 'money', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2C66D', accent: '#2F6F8F', ink: '#6B4A12' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#E7B95A', ink: '#4A3A20' },
  'die-cut': { border: true },
  frost: { fill: '#A7C4D4', accent: '#E4572E', ink: '#1F3A4D' },
  mint: { fill: '#9FE3C9', accent: '#5E4AE3', ink: '#1E5A47' },
};

export default function TradeCoin(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const c = 128;
  // A six-armed snowflake stamped on the coin face.
  const arms = Array.from({ length: 3 }, (_, i) => {
    const a = (i * Math.PI) / 3 + Math.PI / 2;
    const r = 30;
    return sk.poly([[c + Math.cos(a) * r, c + Math.sin(a) * r], [c - Math.cos(a) * r, c - Math.sin(a) * r]], { closed: false });
  });
  const twigs = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 + Math.PI / 2;
    const m: [number, number] = [c + Math.cos(a) * 19, c + Math.sin(a) * 19];
    const w = (d: number): [number, number] => [m[0] + Math.cos(a + d) * 11, m[1] + Math.sin(a + d) * 11];
    return sk.poly([w(0.9), m, w(-0.9)], { closed: false });
  });
  return (
    <Sticker p={p} label="Trade coin">
      {/* coin edge (a darker rim offset down) then the face */}
      <Doodle shape={sk.circle(c, c + 10, 70)} fill={tint(p.fill, -0.22)} hatch={false} />
      <Doodle shape={sk.circle(c, c, 70)} />
      <Line shape={sk.arc(c, c, 52, 0, 359)} weight={p.weight * 0.55} />
      <Line shape={arms} weight={p.weight * 0.9} />
      <Line shape={twigs} weight={p.weight * 0.7} />
      {/* swap arrows orbiting the coin */}
      <Line shape={sk.arrow([[54, 70], [92, 38], [140, 30], [188, 46]], 20)} ink={p.accent} weight={p.weight * 1.1} />
      <Line shape={sk.arrow([[204, 190], [166, 222], [118, 230], [70, 214]], 20)} ink={p.accent} weight={p.weight * 1.1} />
    </Sticker>
  );
}
