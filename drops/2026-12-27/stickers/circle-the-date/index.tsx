import { z } from 'zod';
import { num } from '@/lib/params';
import type { AssetMeta } from '@/lib/types';
import { Doodle, Line, Sticker, sk, stickerSchema, type Pt, type Shape } from '@/kit';

export const meta: AssetMeta = {
  kind: 'sticker',
  name: 'Circle the Date',
  description: 'The day of the month, scrawled and circled twice like it is on the kitchen calendar. Set the day in the editor.',
  tags: ['wedding', 'date', 'circle', 'calendar', 'annotation', 'doodle'],
};

export const schema = stickerSchema({ fill: '#FF7A59', accent: '#FF7A59', ink: '#06303F' }).extend({
  day: num(1, 31, 1, 'Day of the month').default(12),
});

export const variants: Record<string, Partial<z.input<typeof schema>>> = {
  marker: { style: 'marker', wobble: 0.35 },
  pencil: { style: 'pencil' },
  'die-cut': { border: true, day: 27 },
  mint: { accent: '#17C79E', day: 4 },
  plum: { ink: '#3A1D5C', accent: '#E5487A', day: 30 },
};

// Digits as open strokes in a 1 × 1.6 box.
const DIGITS: Record<string, Pt[][]> = {
  '0': [[[0.66, 0.03], [0.4, 0.02], [0.13, 0.32], [0.05, 0.85], [0.22, 1.42], [0.52, 1.6], [0.86, 1.35], [0.96, 0.8], [0.86, 0.27], [0.62, 0.02], [0.42, 0.04]]],
  '1': [[[0.12, 0.42], [0.36, 0.24], [0.58, 0], [0.57, 0.4], [0.56, 0.8], [0.56, 1.6]]],
  '2': [[[0.06, 0.36], [0.28, 0.04], [0.7, 0.04], [0.9, 0.4], [0.66, 0.86], [0.04, 1.58], [0.5, 1.54], [0.98, 1.56]]],
  '3': [[[0.1, 0.18], [0.5, 0], [0.86, 0.3], [0.7, 0.66], [0.4, 0.76], [0.84, 0.92], [0.92, 1.28], [0.56, 1.6], [0.06, 1.42]]],
  '4': [[[0.62, 0], [0.32, 0.6], [0.02, 1.06], [0.5, 1.06], [1, 1.02]], [[0.7, 0.6], [0.68, 1.1], [0.68, 1.6]]],
  '5': [[[0.88, 0.02], [0.24, 0.04], [0.16, 0.66], [0.6, 0.58], [0.94, 0.96], [0.76, 1.46], [0.36, 1.6], [0.04, 1.4]]],
  '6': [[[0.78, 0], [0.3, 0.46], [0.06, 1.08], [0.3, 1.56], [0.72, 1.54], [0.92, 1.16], [0.62, 0.82], [0.12, 1.02]]],
  '7': [[[0.04, 0.06], [0.5, 0.04], [0.94, 0.04], [0.62, 0.8], [0.38, 1.6]]],
  '8': [[[0.8, 0.28], [0.5, 0], [0.18, 0.3], [0.46, 0.7], [0.88, 1.14], [0.62, 1.58], [0.24, 1.52], [0.1, 1.14], [0.5, 0.72], [0.82, 0.28]]],
  '9': [[[0.88, 0.42], [0.56, 0.04], [0.16, 0.26], [0.2, 0.7], [0.6, 0.78], [0.88, 0.42], [0.84, 1], [0.66, 1.6]]],
};

export default function CircleTheDate(props: z.input<typeof schema>) {
  const p = schema.parse(props);
  const s = String(Math.round(p.day));
  const w = s.length > 1 ? 52 : 66;
  const gap = 16;
  const x0 = 128 - (s.length * w + (s.length - 1) * gap) / 2;
  const digits: Shape[] = [...s].flatMap((d, i) => DIGITS[d].map((st) => sk.curve(st.map(([x, y]): Pt => [x0 + i * (w + gap) + x * w, 128 + (y - 0.8) * w]))));
  // One pen stroke, twice round, drifting so the laps don't line up.
  const loop: Pt[] = Array.from({ length: 31 }, (_, i) => {
    const t = i / 30;
    const a = -2.1 + t * Math.PI * 4.15;
    const k = 1 + Math.sin(t * 5) * 0.05 + (t > 0.93 ? (t - 0.93) * 2 : 0);
    return [128 + Math.cos(a) * 92 * k + t * 4, 128 + Math.sin(a) * 74 * k - Math.cos(a) * 9];
  });
  return (
    <Sticker p={p} label={`Circle the Date: ${s}`}>
      {/* die-cut: back the ring so the paper doesn't show between the digits */}
      {p.border && <Doodle shape={sk.ellipse(130, 128, 86, 68, -6)} fill="#FFFFFF" outline={false} hatch={false} />}
      <Line shape={digits} weight={p.weight * 1.7} />
      <Line shape={sk.curve(loop)} ink={p.accent} weight={p.weight * 1.15} />
    </Sticker>
  );
}
