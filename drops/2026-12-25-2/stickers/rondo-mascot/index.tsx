import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { color } from '@/lib/params';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Rondo',
  description: 'Rondo, the Tondo mascot: a two-tone coin in a cone hat, strolling along and waving hello.',
  tags: ['mascot', 'coin', 'character', 'token', 'web3', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F7EFDF', accent: '#E4553D', ink: '#3A1710' }).extend({
  hat: color('Hat').default('#F2B90F'),
  shoe: color('Shoes').default('#4B7CCB'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  blue: { accent: '#4B7CCB', shoe: '#E4553D' },
  candy: { fill: '#FFF3F9', accent: '#FF7EB6', hat: '#8A7BFF', shoe: '#4FD1C5', ink: '#3A1F4A' },
};

const half = (cx: number, cy: number, r: number): Shape => ({
  pts: Array.from({ length: 17 }, (_, i): Pt => {
    const a = -Math.PI / 2 + (i / 16) * Math.PI;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  }),
  closed: true,
  sharp: true,
});

export default function Rondo(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Rondo the coin mascot">
      {/* Arms and legs behind the coin. */}
      <Line shape={[sk.curve([[62, 132], [44, 124], [34, 106], [30, 86]]), sk.curve([[192, 146], [208, 158], [212, 174], [202, 186]])]} weight={p.weight * 1.2} />
      <Line shape={[sk.curve([[104, 192], [98, 206], [90, 216]]), sk.curve([[150, 192], [156, 206], [162, 214]])]} weight={p.weight * 1.2} />
      <Doodle shape={sk.circle(32, 86, 13)} fill={p.hat} />
      <Doodle shape={sk.circle(206, 184, 12)} fill={p.hat} />
      <Doodle shape={sk.ellipse(80, 220, 20, 11, -6)} fill={p.shoe} />
      <Doodle shape={sk.ellipse(174, 219, 20, 11, 6)} fill={p.shoe} />
      <Doodle shape={sk.circle(128, 134, 68)} />
      <Doodle shape={half(128, 134, 68)} fill={p.accent} />
      <Doodle shape={sk.poly([[86, 78], [118, 16], [160, 70]])} fill={p.hat} />
      <Doodle shape={sk.circle(118, 20, 10)} fill={p.accent} hatch={false} />
      {/* Face straddles the two halves. */}
      <Line shape={[sk.curve([[107, 118], [107, 130]]), sk.curve([[150, 118], [150, 130]])]} weight={p.weight * 2} />
      <Line shape={sk.arc(128, 142, 19, 15, 165)} weight={p.weight} />
      <Line shape={[sk.poly([[52, 70], [64, 56]], { closed: false }), sk.poly([[34, 62], [36, 42]], { closed: false })]} weight={p.weight} />
    </Sticker>
  );
}
