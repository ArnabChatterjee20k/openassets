import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Coin Stack',
  description: 'A wobbly stack of gold coins with a big dollar coin leaning on it, for savings goals, cashback and round-ups.',
  tags: ['coins', 'money', 'savings', 'cashback', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC93C', accent: '#FFE9A8', ink: '#7A4E00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  teal: { fill: '#00B3A4', accent: '#9FE6DF', ink: '#004D47' },
  coral: { fill: '#FF6F91', accent: '#FFD1DC', ink: '#7A1F3A' },
};

/** One coin seen from the side: top half of the top rim, straight sides, bottom half of the base. */
function coinSide(cx: number, cy: number, rx: number, ry: number, h: number): Shape {
  const pts: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI;
    pts.push([cx + Math.cos(a) * rx, cy + h + Math.sin(a) * ry]);
  }
  return sk.curve(pts, true);
}

const STACK = [
  { x: 96, y: 182 },
  { x: 102, y: 160 },
  { x: 94, y: 138 },
  { x: 100, y: 116 },
];

export default function CoinStack(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Coin stack">
      {STACK.map((c, i) => (
        <Doodle key={i} shape={coinSide(c.x, c.y, 60, 20, 18)} />
      ))}
      <Doodle shape={sk.ellipse(100, 116, 46, 13)} fill={p.accent} hatch={false} />
      {/* The big coin leaning against the stack */}
      <Doodle shape={sk.circle(178, 152, 50)} />
      <Doodle shape={sk.circle(178, 152, 36)} fill={p.accent} />
      <Line
        shape={[
          sk.curve([[193, 135], [180, 129], [166, 136], [170, 149], [186, 156], [190, 170], [176, 176], [162, 170]]),
          sk.curve([[178, 120], [178, 184]]),
        ]}
        weight={p.weight * 0.9}
      />
      <Doodle shape={sk.sparkle(46, 72, 18)} fill={tint(p.fill, 0.35)} />
    </Sticker>
  );
}
