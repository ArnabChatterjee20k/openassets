import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Opening Burst',
  description: 'A fat starburst with a star in the middle and pop lines around it, for "now open" and "free dessert" callouts.',
  tags: ['burst', 'star', 'grand opening', 'offer', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF8FC3', accent: '#FFF3C9', ink: '#4A1F5C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  mint: { fill: '#5FD8CD', accent: '#FFE3F0', ink: '#1E4A55' },
  lilac: { fill: '#A79BFF', accent: '#FFE3F0', ink: '#33206B' },
};

const ray = (deg: number, r0: number, r1: number) => {
  const a = (deg * Math.PI) / 180;
  const at = (r: number): Pt => [128 + Math.cos(a) * r, 128 + Math.sin(a) * r];
  return sk.poly([at(r0), at(r1)], { closed: false });
};

export default function OpeningBurst(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Starburst">
      <Doodle shape={sk.star(128, 128, 88, 66, 11, -84)} />
      <Doodle shape={sk.star(128, 130, 44, 21, 5, -98)} fill={p.accent} />
      <Doodle shape={sk.ellipse(112, 120, 6, 10, 30)} fill={tint(p.accent, 0.7)} outline={false} hatch={false} />
      {/* Pop lines in the gaps between points. */}
      <Line shape={[ray(-132, 88, 106), ray(-34, 88, 108), ray(-1, 90, 106)]} />
      <Line shape={[ray(64, 90, 106), ray(130, 88, 108), ray(163, 90, 105)]} />
    </Sticker>
  );
}
