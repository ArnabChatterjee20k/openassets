import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Star Burst',
  description: 'A fat lamp-yellow star throwing off short rays, for "new", "limited" and top-pick callouts.',
  tags: ['star', 'burst', 'highlight', 'holiday', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD91A', accent: '#6FA8EE', ink: '#1B4A94' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  berry: { fill: '#FF8A7A', accent: '#2E8B62', ink: '#7A1626' },
  frost: { fill: '#CFE4FA', accent: '#F2B705', ink: '#24568F' },
};

const ray = (deg: number, r0: number, r1: number) => {
  const a = (deg * Math.PI) / 180;
  const at = (r: number): Pt => [128 + Math.cos(a) * r, 132 + Math.sin(a) * r];
  return sk.curve([at(r0), at(r1)]);
};

export default function StarBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Star burst">
      <Doodle shape={sk.star(128, 132, 74, 38, 5, -84)} />
      <Line shape={sk.curve([[104, 130], [112, 116], [124, 110]])} ink="#FFFBE0" weight={p.weight * 1.1} />
      <Line shape={[-48, 24, 96].map((d) => ray(d, 76, 100))} ink={p.accent} weight={p.weight * 1.5} />
      <Line shape={[168, 240].map((d) => ray(d, 76, 100))} ink={p.accent} weight={p.weight * 1.5} />
    </Sticker>
  );
}
