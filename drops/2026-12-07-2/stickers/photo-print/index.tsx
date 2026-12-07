import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Photo Print',
  description: 'A tilted instant photo of a red sun over a blue block with a strip of yellow tape: the "image" half of image-to-text search.',
  tags: ['photo', 'image', 'picture', 'print', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F2EBDD', accent: '#D9381E', ink: '#3A2E1C' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  cobalt: { fill: '#DCE6F7', accent: '#F2B90F', ink: '#0E2650' },
  sunny: { fill: '#FFF3C4', accent: '#F2B90F', ink: '#6B4A00' },
};

const rot = (pts: Pt[], deg: number, cx = 128, cy = 128): Pt[] => {
  const a = (deg * Math.PI) / 180;
  return pts.map(([x, y]): Pt => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
};
const R = -8;
const rect = (x: number, y: number, w: number, h: number): Pt[] => rot([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], R);

export default function PhotoPrint(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const [sx, sy] = rot([[106, 104]], R)[0];
  return (
    <Sticker p={p} label="Photo print">
      {/* card */}
      <Doodle shape={sk.poly(rect(46, 34, 164, 196))} />
      {/* picture window */}
      <Doodle shape={sk.poly(rect(62, 50, 132, 128))} fill={tint('#1D4E9E', 0.75)} hatch={false} />
      {/* the picture: a red sun over a blue block (Bauhaus primaries) */}
      <Doodle shape={sk.circle(sx, sy, 28)} fill={p.accent} />
      <Doodle shape={sk.poly(rect(116, 116, 78, 62))} fill="#1D4E9E" />
      {/* caption scrawl */}
      <Line shape={sk.wave(76, 206, 84, 4, 3)} weight={p.weight * 0.7} />
      {/* yellow tape over the top edge */}
      <Doodle shape={sk.poly(rot([[100, 18], [168, 22], [166, 50], [98, 46]], 6))} fill="#F2B90F" hatch={false} />
    </Sticker>
  );
}
