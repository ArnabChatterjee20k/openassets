import { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Signed Doc',
  description: 'A tilted crayon document with text lines, a loopy signature and a scalloped seal in the corner: e-signed and done.',
  tags: ['document', 'signature', 'e-sign', 'contract', 'doodle'],
};

export const schema = stickerSchema({ fill: '#F0FFE0', accent: '#C6FF00', ink: '#2E3D00' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true },
  magenta: { fill: '#FFE0FB', accent: '#FF00E5', ink: '#4A0044' },
  riso: { fill: '#F4EFE6', accent: '#FF48B0', ink: '#1F2A6B' },
};

// Rotate points around the page centre so the sheet sits at a jaunty angle.
const R = (-8 * Math.PI) / 180;
const rot = (pts: Pt[]): Pt[] => pts.map(([x, y]): Pt => [128 + (x - 128) * Math.cos(R) - (y - 128) * Math.sin(R), 128 + (x - 128) * Math.sin(R) + (y - 128) * Math.cos(R)]);

export default function SignedDoc(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const lines = [70, 92, 114].map((y, i) => sk.curve(rot([[76, y], [i === 2 ? 140 : 180, y]])));
  return (
    <Sticker p={p} label="Signed document">
      {/* page with a folded corner */}
      <Doodle shape={sk.poly(rot([[56, 34], [170, 34], [200, 64], [200, 222], [56, 222]]))} />
      <Doodle shape={sk.poly(rot([[170, 34], [170, 64], [200, 64]]))} fill={p.ink} outline={false} hatch={false} />
      <Line shape={lines} weight={p.weight * 0.8} />
      {/* signature line + signature */}
      <Line shape={sk.curve(rot([[76, 186], [150, 186]]))} weight={p.weight * 0.6} />
      <Line shape={sk.curve(rot([[78, 178], [88, 150], [96, 176], [104, 158], [112, 176], [122, 160], [130, 174], [146, 166]]))} weight={p.weight * 0.9} />
      {/* the seal, overlapping the page edge */}
      <Doodle shape={sk.star(184, 196, 34, 29, 16)} fill={p.accent} />
      <Line shape={sk.poly([[170, 196], [180, 206], [198, 184]], { closed: false })} weight={p.weight * 0.9} />
    </Sticker>
  );
}
