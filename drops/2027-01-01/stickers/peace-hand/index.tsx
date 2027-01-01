import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';
import { color } from '@/lib/params';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Peace Hand',
  description: 'A chunky V-sign in a knitted cuff, the pose every booth photo ends up with.',
  tags: ['peace', 'hand', 'pose', 'v sign', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFC9A8', accent: '#A99EFF', ink: '#5A2A63' }).extend({
  nail: color('Nails').default('#FF6FAE'),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', fill: '#D9A07E', ink: '#4A3A55' },
  'die-cut': { border: true },
  deep: { fill: '#9A6246', accent: '#FFB04D', nail: '#FFD84D', ink: '#3E1F1A' },
  mint: { fill: '#E3AC84', accent: '#4FD1C5', nail: '#8A7BFF', ink: '#4A2A45', border: true },
};

/** A finger: parallel sides and a round tip, from root (x0, y0) to tip (x1, y1). */
function finger(x0: number, y0: number, x1: number, y1: number, r: number) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const pts: [number, number][] = [];
  const cap = (x: number, y: number, from: number) => {
    for (let i = 0; i <= 6; i++) pts.push([x + Math.cos(from + (i / 6) * Math.PI) * r, y + Math.sin(from + (i / 6) * Math.PI) * r]);
  };
  cap(x1, y1, a - Math.PI / 2);
  pts.push([(x0 + x1) / 2 + Math.cos(a + Math.PI / 2) * r, (y0 + y1) / 2 + Math.sin(a + Math.PI / 2) * r]);
  cap(x0, y0, a + Math.PI / 2);
  pts.push([(x0 + x1) / 2 + Math.cos(a - Math.PI / 2) * r, (y0 + y1) / 2 + Math.sin(a - Math.PI / 2) * r]);
  return sk.curve(pts, true);
}

export default function PeaceHand(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const w = p.weight;
  return (
    <Sticker p={p} label="Peace sign hand">
      <Doodle shape={finger(100, 150, 72, 50, 18)} />
      <Doodle shape={finger(128, 150, 152, 46, 18)} />
      {/* Palm covers the finger roots */}
      <Doodle shape={sk.rect(80, 126, 100, 82, 32)} />
      {/* Ring and little finger folded down, thumb pinning them */}
      <Doodle shape={finger(143, 158, 143, 138, 14)} weight={w * 0.9} />
      <Doodle shape={finger(169, 162, 169, 146, 13)} weight={w * 0.9} />
      <Doodle shape={finger(90, 178, 143, 170, 15)} />
      <Doodle shape={sk.ellipse(69, 43, 9, 11, -14)} fill={p.nail} weight={w * 0.6} hatch={false} />
      <Doodle shape={sk.ellipse(154, 39, 9, 11, 13)} fill={p.nail} weight={w * 0.6} hatch={false} />
      <Doodle shape={sk.ellipse(147, 169, 8, 8)} fill={p.nail} weight={w * 0.6} hatch={false} />
      <Doodle shape={sk.rect(80, 198, 100, 32, 12)} fill={p.accent} />
      <Line shape={[sk.curve([[106, 205], [105, 224]]), sk.curve([[130, 205], [130, 224]]), sk.curve([[154, 205], [155, 224]])]} weight={w * 0.7} />
    </Sticker>
  );
}
