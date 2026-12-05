import type { z } from 'zod';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, tint, type Pt } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Dog-Ear Page',
  description: 'One crayon sheet with a folded corner, three written lines, a yellow highlighter swipe and a pink caret: Recto’s one page.',
  tags: ['page', 'note', 'paper', 'doodle', 'notepad'],
};

export const schema = stickerSchema({ fill: '#FBF5EA', accent: '#FF48B0', ink: '#1F2A6B' });

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil', ink: '#3A3A4A' },
  'die-cut': { border: true },
  'riso blue': { fill: '#BFDDF2', accent: '#FF48B0', ink: '#0B3D6B' },
  'pink sheet': { fill: '#FFD3EA', accent: '#0078BF', ink: '#7A1450' },
};

// Tilt the whole page a few degrees so it feels dropped onto the layout.
const R = (-7 * Math.PI) / 180;
const rot = ([x, y]: Pt): Pt => {
  const dx = x - 128, dy = y - 128;
  return [128 + dx * Math.cos(R) - dy * Math.sin(R), 128 + dx * Math.sin(R) + dy * Math.cos(R)];
};
const P = (pts: Pt[]) => pts.map(rot);

export default function DogEarPage(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  return (
    <Sticker p={p} label="Dog-eared page">
      <Doodle shape={sk.poly(P([[52, 32], [166, 32], [208, 74], [208, 222], [52, 222]]))} />
      <Doodle shape={sk.poly(P([[166, 32], [166, 74], [208, 74]]))} fill={tint(p.fill, -0.12)} hatch={false} />
      {/* highlighter swipe behind the middle line */}
      <Doodle shape={sk.poly(P([[70, 120], [190, 116], [192, 142], [72, 146]]))} fill="#FFE800" outline={false} hatch={false} />
      <Line shape={sk.curve(P([[76, 88], [112, 85], [148, 88]]))} weight={p.weight * 1.1} />
      <Line shape={sk.curve(P([[76, 132], [130, 128], [184, 131]]))} weight={p.weight * 1.1} />
      <Line shape={sk.curve(P([[76, 174], [118, 171], [160, 174]]))} weight={p.weight * 1.1} />
      <Line shape={sk.curve(P([[76, 202], [96, 201], [114, 203]]))} weight={p.weight * 1.1} />
      {/* the blinking caret */}
      <Doodle shape={sk.poly(P([[126, 184], [136, 184], [136, 214], [126, 214]]))} fill={p.accent} hatch={false} />
    </Sticker>
  );
}
