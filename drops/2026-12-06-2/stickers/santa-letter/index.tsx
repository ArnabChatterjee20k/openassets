import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Santa Letter',
  description: 'An airmail envelope to the North Pole with a heart seal and a stamp: the "send your child’s details to Santa" doodle.',
  tags: ['letter', 'envelope', 'airmail', 'north pole', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FFD3C2', accent: '#FF4F6D', ink: '#5A1238' }).extend({});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  plum: { fill: '#E3D2FA', accent: '#7B2CBF', ink: '#2E0F4A' },
  mint: { fill: '#D7F2EA', accent: '#FF4F6D', ink: '#1E4A40' },
};

export default function SantaLetter(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const x0 = 34, y0 = 70, w = 188, h = 124;
  return (
    <Sticker p={p} label="Letter to Santa">
      <Doodle shape={sk.rect(x0, y0 + 6, w, h, 8)} />
      {/* flap */}
      <Line shape={sk.poly([[x0 + 6, y0 + 14], [128, y0 + 84], [x0 + w - 6, y0 + 14]], { closed: false })} weight={p.weight * 0.9} />
      {/* airmail dashes along the bottom edge */}
      <Line
        shape={Array.from({ length: 6 }, (_, i) => sk.curve([[x0 + 18 + i * 29, y0 + h - 4], [x0 + 34 + i * 29, y0 + h - 22]]))}
        ink={p.accent}
        weight={p.weight * 1.25}
      />
      {/* stamp, top right */}
      <Doodle shape={sk.rect(172, 44, 44, 52, 4)} fill={p.accent} />
      <Doodle shape={sk.star(194, 70, 13, 6)} fill="#FFE7A8" hatch={false} />
      {/* heart seal */}
      <Doodle shape={sk.heart(128, y0 + 84, 26)} fill={p.accent} />
    </Sticker>
  );
}
