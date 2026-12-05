import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Pencil Stub',
  description: 'A chewed-down crayon pencil mid-scribble, with a pink eraser and a little loop of graphite trailing from its tip.',
  tags: ['pencil', 'write', 'note', 'doodle', 'stationery'],
};

export const schema = stickerSchema({ fill: '#FFE14D', accent: '#FF48B0', ink: '#6B4A00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  'riso blue': { fill: '#5FA8DD', accent: '#FFE800', ink: '#0B3D6B' },
  navy: { fill: '#3B4A9A', accent: '#FF48B0', ink: '#141B47' },
};

// Built along a horizontal axis, then rotated so the tip points down-left.
const A = (-38 * Math.PI) / 180;
const CX = 140, CY = 112;
const T = (pts: Pt[]) => pts.map(([x, y]): Pt => [CX + x * Math.cos(A) - y * Math.sin(A), CY + x * Math.sin(A) + y * Math.cos(A)]);

// Cursive "lll" loops (a prolate cycloid) running from under the tip to the right.
const LOOPS: Pt[] = Array.from({ length: 49 }, (_, i) => {
  const t = i / 48;
  const ph = t * Math.PI * 2 * 3;
  return [62 + 130 * t + 16 * Math.sin(ph), 214 - 17 * (1 - Math.cos(ph))];
});

export default function PencilStub(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const wood = '#F2C894';
  return (
    <Sticker p={p} label="Pencil">
      {/* graphite scribble the pencil just wrote */}
      <Line shape={sk.curve(LOOPS)} weight={p.weight * 0.9} />
      <Doodle shape={sk.poly(T([[-56, -20], [52, -20], [52, 20], [-56, 20]]))} />
      <Line shape={sk.poly(T([[-54, 0], [50, 0]]), { closed: false })} ink={tint(p.fill, -0.25)} weight={p.weight * 0.6} />
      <Doodle shape={sk.poly(T([[-56, -20], [-98, 0], [-56, 20]]))} fill={wood} hatch={false} />
      <Doodle shape={sk.poly(T([[-80, -9], [-100, 0], [-80, 9]]))} fill={p.ink} outline={false} hatch={false} />
      <Doodle shape={sk.poly(T([[52, -21], [72, -21], [72, 21], [52, 21]]))} fill="#C9CCD6" hatch={false} />
      <Doodle shape={sk.poly(T([[72, -20], [92, -20], [100, -12], [100, 12], [92, 20], [72, 20]]), { sharp: false })} fill={p.accent} />
    </Sticker>
  );
}
